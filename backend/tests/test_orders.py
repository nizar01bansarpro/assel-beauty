"""
Order flow tests.

These use FastAPI's TestClient with mocked DB sessions and external services
so no real database or network is required.
"""
from __future__ import annotations

import uuid
from decimal import Decimal
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi.testclient import TestClient

from tests.conftest import make_order, make_order_item


# ---------------------------------------------------------------------------
# App fixture with overridden dependencies
# ---------------------------------------------------------------------------


@pytest.fixture
def mock_db():
    """Async mock session that returns sensible defaults."""
    session = AsyncMock()
    # flush() and commit() succeed silently
    session.flush = AsyncMock()
    session.commit = AsyncMock()
    session.rollback = AsyncMock()
    session.add = MagicMock()
    return session


@pytest.fixture
def client(mock_db):
    from app.main import app
    from app.db.database import get_db
    from app.core.config import get_settings

    # Override DB dependency
    async def _override_db():
        yield mock_db

    # Settings that skip MaxMind (no credentials) and use approve fail mode
    test_settings = MagicMock()
    test_settings.maxmind_account_id = ""
    test_settings.maxmind_license_key = ""
    test_settings.maxmind_fail_mode = "approve"
    test_settings.fraud_approve_risk_below = 10.0
    test_settings.fraud_hold_risk_below = 60.0
    test_settings.fraud_reject_anonymizer = True
    test_settings.fraud_require_country = "MA"
    test_settings.rate_limit_order_per_ip_hour = 3
    test_settings.rate_limit_order_per_phone_day = 2
    test_settings.order_public_id_prefix = "ASL"
    test_settings.currency = "MAD"
    test_settings.track_test_orders = False
    test_settings.meta_capi_enabled = False
    test_settings.tiktok_capi_enabled = False
    test_settings.snap_capi_enabled = False
    test_settings.tracking_dry_run = True
    test_settings.google_sheets_webhook_url = ""
    test_settings.app_version = "1.0.0"
    test_settings.frontend_url = "https://assel.shop"

    app.dependency_overrides[get_db] = _override_db
    app.dependency_overrides[get_settings] = lambda: test_settings

    with TestClient(app, raise_server_exceptions=True) as c:
        yield c

    app.dependency_overrides.clear()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

VALID_PAYLOAD = {
    "customer": {"name": "أميمة", "phone": "0612345678"},
    "cart": {"items": [{"product_id": "coming_soon_1", "offer_id": "default_1", "quantity": 1}]},
    "tracking": {},
}


def _make_order_for_db(mock_db: AsyncMock, **overrides):
    """Pre-configure mock_db.execute to return an order for GET/upsell lookups."""
    order = make_order(**overrides)
    result_mock = MagicMock()
    result_mock.scalar_one_or_none.return_value = order
    result_mock.scalar.return_value = 0
    mock_db.execute = AsyncMock(return_value=result_mock)
    return order


# ---------------------------------------------------------------------------
# POST /api/v1/orders — coming_soon rejection
# ---------------------------------------------------------------------------


def test_create_order_rejects_coming_soon(client, mock_db):
    """All catalog products are coming_soon → 422 on any order attempt."""
    # DB returns count=0 for velocity checks
    count_result = MagicMock()
    count_result.scalar.return_value = 0
    mock_db.execute = AsyncMock(return_value=count_result)

    response = client.post(
        "/api/v1/orders",
        json=VALID_PAYLOAD,
    )
    assert response.status_code == 422
    assert "coming_soon" in response.text


# ---------------------------------------------------------------------------
# POST /api/v1/orders — invalid phone
# ---------------------------------------------------------------------------


def test_create_order_invalid_phone(client, mock_db):
    count_result = MagicMock()
    count_result.scalar.return_value = 0
    mock_db.execute = AsyncMock(return_value=count_result)

    payload = {
        "customer": {"name": "Test", "phone": "+33612345678"},
        "cart": {"items": [{"product_id": "coming_soon_1", "offer_id": "default_1"}]},
        "tracking": {},
    }
    response = client.post("/api/v1/orders", json=payload)
    assert response.status_code == 422


def test_create_order_empty_phone(client, mock_db):
    payload = {
        "customer": {"name": "Test", "phone": ""},
        "cart": {"items": [{"product_id": "coming_soon_1", "offer_id": "default_1"}]},
        "tracking": {},
    }
    response = client.post("/api/v1/orders", json=payload)
    assert response.status_code == 422


# ---------------------------------------------------------------------------
# POST /api/v1/orders — successful order (using active product + mocked DB)
# ---------------------------------------------------------------------------


def test_create_order_success(client, mock_db):
    """End-to-end happy path using an active product (patched catalog)."""
    from unittest.mock import patch as _patch

    active_products = {
        "product_active": {
            "slug": "product-active",
            "status": "active",
            "name_ar": "منتج نشط",
        }
    }

    # DB returns count=0 for all SELECT COUNT queries
    count_result = MagicMock()
    count_result.scalar.return_value = 0
    mock_db.execute = AsyncMock(return_value=count_result)

    payload = {
        "customer": {"name": "أميمة", "phone": "0612345678"},
        "cart": {"items": [{"product_id": "product_active", "offer_id": "default_1", "quantity": 1}]},
        "tracking": {
            "utm_source": "instagram",
            "utm_medium": "cpc",
            "utm_campaign": "summer",
            "fbp": "fb.1.123.abc",
        },
    }

    with _patch("app.api.v1.orders.recalculate_cart") as mock_recalc, \
         _patch("app.api.v1.orders.asyncio.create_task"):
        mock_recalc.return_value = {
            "line_items": [
                {
                    "product_id": "product_active",
                    "product_slug": "product-active",
                    "product_name_ar": "منتج نشط",
                    "offer_id": "default_1",
                    "offer_label_ar": "قطعة واحدة - تجربة",
                    "quantity": 1,
                    "unit_price_mad": 199.0,
                    "total_price_mad": 199.0,
                    "is_upsell": False,
                }
            ],
            "subtotal_mad": 199.0,
            "total_mad": 199.0,
        }

        response = client.post("/api/v1/orders", json=payload)

    assert response.status_code == 201
    data = response.json()
    assert data["ok"] is True
    assert data["total_mad"] == 199.0
    assert data["currency"] == "MAD"
    assert data["is_test"] is False
    assert "public_order_id" in data
    assert "order_id" in data
    assert "event_id" in data


def test_create_order_test_phone_bypasses_fraud(client, mock_db):
    """Test phone 0777307387 sets is_test=True and skips fraud checks."""
    from unittest.mock import patch as _patch

    count_result = MagicMock()
    count_result.scalar.return_value = 0
    mock_db.execute = AsyncMock(return_value=count_result)

    payload = {
        "customer": {"name": "Test", "phone": "0777307387"},
        "cart": {"items": [{"product_id": "product_active", "offer_id": "default_1"}]},
        "tracking": {},
    }

    with _patch("app.api.v1.orders.recalculate_cart") as mock_recalc, \
         _patch("app.api.v1.orders.asyncio.create_task"), \
         _patch("app.api.v1.orders.check_maxmind") as mock_mm:
        mock_recalc.return_value = {
            "line_items": [
                {
                    "product_id": "product_active",
                    "product_slug": "product-active",
                    "product_name_ar": "منتج نشط",
                    "offer_id": "default_1",
                    "offer_label_ar": "قطعة واحدة - تجربة",
                    "quantity": 1,
                    "unit_price_mad": 199.0,
                    "total_price_mad": 199.0,
                    "is_upsell": False,
                }
            ],
            "subtotal_mad": 199.0,
            "total_mad": 199.0,
        }
        response = client.post("/api/v1/orders", json=payload)

    # MaxMind should NOT have been called for the test phone
    mock_mm.assert_not_called()

    assert response.status_code == 201
    data = response.json()
    assert data["is_test"] is True


# ---------------------------------------------------------------------------
# GET /api/v1/orders/{public_order_id}
# ---------------------------------------------------------------------------


def test_get_order_not_found(client, mock_db):
    result_mock = MagicMock()
    result_mock.scalar_one_or_none.return_value = None
    mock_db.execute = AsyncMock(return_value=result_mock)

    response = client.get("/api/v1/orders/ASL-20260101-9999")
    assert response.status_code == 404


def test_get_order_found(client, mock_db):
    order = make_order(public_order_id="ASL-20260101-0001", status="approved", total_mad=Decimal("199.00"))
    result_mock = MagicMock()
    result_mock.scalar_one_or_none.return_value = order
    mock_db.execute = AsyncMock(return_value=result_mock)

    response = client.get("/api/v1/orders/ASL-20260101-0001")
    assert response.status_code == 200
    data = response.json()
    assert data["public_order_id"] == "ASL-20260101-0001"
    assert data["status"] == "approved"
    assert data["total_mad"] == 199.0


# ---------------------------------------------------------------------------
# Health endpoints
# ---------------------------------------------------------------------------


def test_health_liveness(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["ok"] is True
