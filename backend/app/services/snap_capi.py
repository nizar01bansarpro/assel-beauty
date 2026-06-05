from __future__ import annotations

import hashlib
import time
from typing import TYPE_CHECKING

import httpx
import structlog

from app.services.phone import phone_digits_only

if TYPE_CHECKING:
    from app.core.config import Settings

logger = structlog.get_logger(__name__)


def _hash_snap(value: str) -> str:
    """SHA-256 hash for Snapchat user data fields."""
    return hashlib.sha256(value.encode()).hexdigest()


async def send_snap_purchase(
    event_id: str,
    order_id: str,
    total_mad: float,
    items: list[dict],
    phone_e164: str,
    ip: str,
    user_agent: str,
    snap_click_id: str | None,
    page_url: str,
    settings: "Settings",
) -> bool:
    """
    Send a PURCHASE event to the Snapchat Conversions API.

    Phone: digits-only (strip '+'), then SHA-256 hashed.
    Uses client_dedup_id = event_id for deduplication.
    Returns True on success (never raises).
    """
    if settings.tracking_dry_run:
        logger.info("snap_capi_dry_run", event_id=event_id, order_id=order_id)
        return True

    if not settings.snap_pixel_id or not settings.snap_access_token:
        logger.debug("snap_capi_not_configured")
        return False

    phone_digits = phone_digits_only(phone_e164)
    phone_hash = _hash_snap(phone_digits)

    items_payload = [
        {
            "item_ids": [item.get("product_id", "")],
            "item_category": "beauty",
            "quantity": item.get("quantity", 1),
            "price": item.get("unit_price_mad", 0),
        }
        for item in items
    ]

    user_data: dict = {
        "ph": [phone_hash],
        "client_ip_address": ip,
        "client_user_agent": user_agent,
    }
    if snap_click_id:
        user_data["sc_click_id"] = snap_click_id

    payload = {
        "pixel_id": settings.snap_pixel_id,
        "event": "PURCHASE",
        "event_time": int(time.time()),
        "client_dedup_id": event_id,
        "event_source_url": page_url,
        "user_data": user_data,
        "custom_data": {
            "currency": "MAD",
            "price": str(total_mad),
            "transaction_id": order_id,
            "item_ids": [item.get("product_id", "") for item in items],
            "items": items_payload,
        },
    }

    headers = {
        "Authorization": f"Bearer {settings.snap_access_token}",
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                settings.snap_api_url,
                json=payload,
                headers=headers,
            )
            response.raise_for_status()
            logger.info("snap_capi_ok", event_id=event_id)
            return True
    except Exception as exc:
        logger.error("snap_capi_failed", event_id=event_id, error=str(exc))
        return False
