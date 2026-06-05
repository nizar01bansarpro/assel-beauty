from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import TYPE_CHECKING

import httpx
import structlog

if TYPE_CHECKING:
    from app.core.config import Settings
    from app.models.order import Order, OrderItem

logger = structlog.get_logger(__name__)


def build_sheets_payload(order: "Order", items: list["OrderItem"], *, secret: str = "") -> dict:
    """
    Build the JSON payload the Google Apps Script webhook expects:
      { "secret": "...", "order": { ...nested fields... } }

    The Apps Script reads payload.secret for auth and payload.order for row data.
    Nested structure matches the toRow() function in google-sheets-orders-webhook.js.
    """
    utm: dict = order.utm or {}
    click_ids: dict = order.click_ids or {}
    pixel_event_ids: dict = order.pixel_event_ids or {}
    fraud_reasons_raw = order.fraud_reasons or []
    maxmind_resp: dict = order.maxmind_response or {}

    ip_country = (
        maxmind_resp.get("ip_country")
        or maxmind_resp.get("ip_address", {}).get("country", {}).get("iso_code", "")
        if isinstance(maxmind_resp, dict)
        else ""
    )

    items_list = [
        {
            "product_id": item.product_id,
            "product_name_ar": item.product_name_ar,
            "offer_id": item.offer_id,
            "offer_label_ar": item.offer_label_ar,
            "quantity": item.quantity,
            "unit_price_mad": float(item.unit_price_mad),
            "total_price_mad": float(item.total_price_mad),
            "is_upsell": item.is_upsell,
        }
        for item in items
    ]

    order_body = {
        "id": str(order.id),
        "public_order_id": order.public_order_id,
        "status": order.status,
        "is_test": order.is_test,
        "customer_name": order.customer_name,
        "phone_e164": order.phone_e164,
        "phone_national": order.phone_national,
        "subtotal_mad": float(order.subtotal_mad),
        "shipping_mad": float(order.shipping_mad),
        "discount_mad": float(order.discount_mad),
        "total_mad": float(order.total_mad),
        "currency": order.currency,
        "payment_method": order.payment_method,
        "ip_address": order.ip_address,
        "user_agent": order.user_agent,
        "created_at": order.created_at.isoformat() if order.created_at else None,
        "items": items_list,
        "fraud": {
            "status": order.fraud_status,
            "score": order.fraud_score,
            "reasons": fraud_reasons_raw if isinstance(fraud_reasons_raw, list) else [],
            "ip_country": ip_country,
        },
        "tracking": {
            "utm": {
                "source": utm.get("utm_source"),
                "medium": utm.get("utm_medium"),
                "campaign": utm.get("utm_campaign"),
                "content": utm.get("utm_content"),
                "term": utm.get("utm_term"),
            },
            "click_ids": {
                "fbclid": click_ids.get("fbc"),
                "ttclid": click_ids.get("ttclid"),
                "snap_click_id": click_ids.get("snap_click_id"),
            },
            "event_ids": {
                "meta": pixel_event_ids.get("meta"),
                "tiktok": pixel_event_ids.get("tiktok"),
                "snap": pixel_event_ids.get("snap"),
                "purchase": pixel_event_ids.get("meta"),
            },
            "landing_page": utm.get("landing_page"),
            "referrer": utm.get("referrer"),
        },
    }

    return {"secret": secret, "order": order_body}


async def send_to_sheets(
    order: "Order",
    items: list["OrderItem"],
    settings: "Settings",
) -> bool:
    """
    POST the order payload to the Google Sheets Apps Script webhook.

    The Apps Script validates payload.secret (plain shared secret in body).
    Returns True on success, False on any failure (never raises, never crashes checkout).
    """
    if not settings.google_sheets_webhook_url:
        logger.debug("sheets_webhook_not_configured")
        return False

    payload = build_sheets_payload(order, items, secret=settings.google_sheets_webhook_secret)
    payload_bytes = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    headers: dict[str, str] = {"Content-Type": "application/json; charset=utf-8"}

    try:
        async with httpx.AsyncClient(timeout=settings.google_sheets_timeout_seconds) as client:
            response = await client.post(
                settings.google_sheets_webhook_url,
                content=payload_bytes,
                headers=headers,
            )
            response.raise_for_status()
            logger.info("sheets_sync_ok", public_order_id=order.public_order_id)
            return True
    except Exception as exc:
        logger.error(
            "sheets_sync_failed",
            public_order_id=order.public_order_id,
            error=str(exc),
        )
        return False
