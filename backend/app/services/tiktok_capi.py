from __future__ import annotations

import time
from typing import TYPE_CHECKING

import httpx
import structlog

from app.services.phone import hash_phone_sha256

if TYPE_CHECKING:
    from app.core.config import Settings

logger = structlog.get_logger(__name__)


async def send_tiktok_purchase(
    event_id: str,
    order_id: str,
    total_mad: float,
    items: list[dict],
    phone_e164: str,
    ip: str,
    user_agent: str,
    ttclid: str | None,
    ttp: str | None,
    page_url: str,
    settings: "Settings",
) -> bool:
    """
    Send a CompletePayment event to the TikTok Events API.

    Hashes phone with SHA-256. Returns True on success (never raises).
    """
    if settings.tracking_dry_run:
        logger.info("tiktok_capi_dry_run", event_id=event_id, order_id=order_id)
        return True

    if not settings.tiktok_pixel_id or not settings.tiktok_access_token:
        logger.debug("tiktok_capi_not_configured")
        return False

    phone_hash = hash_phone_sha256(phone_e164)

    contents = [
        {
            "content_id": item.get("product_id", ""),
            "quantity": item.get("quantity", 1),
            "price": item.get("unit_price_mad", 0),
        }
        for item in items
    ]

    user_data: dict = {
        "phone_number": phone_hash,
        "ip": ip,
        "user_agent": user_agent,
    }
    if ttclid:
        user_data["ttclid"] = ttclid
    if ttp:
        user_data["ttp"] = ttp

    payload = {
        "pixel_code": settings.tiktok_pixel_id,
        "event": "CompletePayment",
        "event_id": event_id,
        "timestamp": str(int(time.time())),
        "context": {
            "page": {"url": page_url},
            "user": user_data,
        },
        "properties": {
            "currency": "MAD",
            "value": total_mad,
            "contents": contents,
            "order_id": order_id,
        },
    }

    headers = {
        "Access-Token": settings.tiktok_access_token,
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                settings.tiktok_events_api_url,
                json=payload,
                headers=headers,
            )
            response.raise_for_status()
            logger.info("tiktok_capi_ok", event_id=event_id)
            return True
    except Exception as exc:
        logger.error("tiktok_capi_failed", event_id=event_id, error=str(exc))
        return False
