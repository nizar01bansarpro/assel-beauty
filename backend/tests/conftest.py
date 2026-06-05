"""
Shared pytest fixtures and environment setup.

Must be imported before any app modules to ensure DATABASE_URL is set
(required by Pydantic Settings even when no real DB is used).
"""
import os

# Provide a dummy DATABASE_URL so Pydantic Settings can initialize in tests
# that don't actually connect to a database.
os.environ.setdefault(
    "DATABASE_URL",
    "postgresql+asyncpg://test:test@localhost:5432/asselbeauty_test",
)
os.environ.setdefault("MAXMIND_FAIL_MODE", "approve")

import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from decimal import Decimal
import uuid
from datetime import datetime, timezone


# ---------------------------------------------------------------------------
# Minimal mock Order / OrderItem helpers used across multiple test files
# ---------------------------------------------------------------------------


def make_order(**kwargs) -> MagicMock:
    """Create a mock Order object with sensible defaults."""
    order = MagicMock()
    order.id = kwargs.get("id", uuid.uuid4())
    order.public_order_id = kwargs.get("public_order_id", "ASL-20260101-0001")
    order.status = kwargs.get("status", "approved")
    order.customer_name = kwargs.get("customer_name", "أميمة")
    order.phone_e164 = kwargs.get("phone_e164", "+212612345678")
    order.phone_national = kwargs.get("phone_national", "0612345678")
    order.phone_sha256 = kwargs.get("phone_sha256", "abc123")
    order.payment_method = kwargs.get("payment_method", "cod")
    order.subtotal_mad = kwargs.get("subtotal_mad", Decimal("199.00"))
    order.shipping_mad = kwargs.get("shipping_mad", Decimal("0.00"))
    order.discount_mad = kwargs.get("discount_mad", Decimal("0.00"))
    order.total_mad = kwargs.get("total_mad", Decimal("199.00"))
    order.currency = kwargs.get("currency", "MAD")
    order.is_test = kwargs.get("is_test", False)
    order.fraud_status = kwargs.get("fraud_status", "approved")
    order.fraud_score = kwargs.get("fraud_score", 3.5)
    order.fraud_reasons = kwargs.get("fraud_reasons", [])
    order.maxmind_response = kwargs.get("maxmind_response", {"ip_country": "MA"})
    order.utm = kwargs.get("utm", {
        "utm_source": "instagram",
        "utm_medium": "cpc",
        "utm_campaign": "summer",
        "utm_content": None,
        "utm_term": None,
        "landing_page": "https://assel.shop/",
        "referrer": None,
    })
    order.click_ids = kwargs.get("click_ids", {
        "fbc": "fb.1.123.abc",
        "ttclid": None,
        "snap_click_id": None,
    })
    order.pixel_event_ids = kwargs.get("pixel_event_ids", {
        "meta": "evt-001",
        "tiktok": "evt-001",
        "snap": "evt-001",
    })
    order.ip_address = kwargs.get("ip_address", "1.2.3.4")
    order.user_agent = kwargs.get("user_agent", "Mozilla/5.0")
    order.sheet_sync_status = kwargs.get("sheet_sync_status", None)
    order.sheet_sync_error = kwargs.get("sheet_sync_error", None)
    order.created_at = kwargs.get("created_at", datetime(2026, 1, 1, 12, 0, 0, tzinfo=timezone.utc))
    return order


def make_order_item(**kwargs) -> MagicMock:
    item = MagicMock()
    item.id = kwargs.get("id", uuid.uuid4())
    item.order_id = kwargs.get("order_id", uuid.uuid4())
    item.product_id = kwargs.get("product_id", "coming_soon_1")
    item.product_slug = kwargs.get("product_slug", "coming-soon-1")
    item.product_name_ar = kwargs.get("product_name_ar", "منتج عناية مختار قريباً")
    item.offer_id = kwargs.get("offer_id", "default_1")
    item.offer_label_ar = kwargs.get("offer_label_ar", "قطعة واحدة - تجربة")
    item.quantity = kwargs.get("quantity", 1)
    item.unit_price_mad = kwargs.get("unit_price_mad", Decimal("199.00"))
    item.total_price_mad = kwargs.get("total_price_mad", Decimal("199.00"))
    item.is_upsell = kwargs.get("is_upsell", False)
    item.created_at = kwargs.get("created_at", datetime(2026, 1, 1, 12, 0, 0, tzinfo=timezone.utc))
    return item
