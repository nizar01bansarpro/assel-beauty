from __future__ import annotations

import time
from typing import TYPE_CHECKING

import httpx
import structlog

from app.services.phone import hash_phone_sha256

if TYPE_CHECKING:
    from app.core.config import Settings

logger = structlog.get_logger(__name__)


async def send_meta_purchase(
    event_id: str,
    order_id: str,
    total_mad: float,
    items: list[dict],
    phone_e164: str,
    ip: str,
    user_agent: str,
    fbp: str | None,
    fbc: str | None,
    event_source_url: str,
    settings: "Settings",
) -> bool:
    """
    Send a Purchase event to the Meta Conversions API.

    Hashes phone with SHA-256. Uses event_id for server-side deduplication.
    Returns True on success; logs and returns False on any error (never raises).
    """
    if settings.tracking_dry_run:
        logger.info("meta_capi_dry_run", event_id=event_id, order_id=order_id)
        return True

    if not settings.meta_pixel_id or not settings.meta_access_token:
        logger.debug("meta_capi_not_configured")
        return False

    phone_hash = hash_phone_sha256(phone_e164)

    contents = [
        {
            "id": item.get("product_id", ""),
            "quantity": item.get("quantity", 1),
            "item_price": item.get("unit_price_mad", 0),
        }
        for item in items
    ]

    user_data: dict = {
        "ph": [phone_hash],
        "client_ip_address": ip,
        "client_user_agent": user_agent,
    }
    if fbp:
        user_data["fbp"] = fbp
    if fbc:
        user_data["fbc"] = fbc

    payload = {
        "data": [
            {
                "event_name": "Purchase",
                "event_time": int(time.time()),
                "event_id": event_id,
                "event_source_url": event_source_url,
                "action_source": "website",
                "user_data": user_data,
                "custom_data": {
                    "currency": "MAD",
                    "value": total_mad,
                    "contents": contents,
                    "content_type": "product",
                    "order_id": order_id,
                },
            }
        ],
        "access_token": settings.meta_access_token,
    }

    url = (
        f"https://graph.facebook.com/{settings.meta_api_version}"
        f"/{settings.meta_pixel_id}/events"
    )

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
            logger.info("meta_capi_ok", event_id=event_id)
            return True
    except Exception as exc:
        logger.error("meta_capi_failed", event_id=event_id, error=str(exc))
        return False
