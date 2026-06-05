"""
Tests for the Google Sheets webhook payload builder.
The Apps Script expects: { "secret": "...", "order": { ...nested... } }
"""
import pytest

from app.services.sheets import build_sheets_payload
from tests.conftest import make_order, make_order_item


# ---------------------------------------------------------------------------
# Required top-level structure
# ---------------------------------------------------------------------------


def test_sheets_payload_has_secret_and_order_keys():
    order = make_order()
    items = [make_order_item(order_id=order.id)]
    payload = build_sheets_payload(order, items, secret="test-secret")
    assert "secret" in payload
    assert "order" in payload
    assert payload["secret"] == "test-secret"


def test_sheets_payload_order_has_tracking_fraud_items():
    order = make_order()
    items = [make_order_item(order_id=order.id)]
    payload = build_sheets_payload(order, items)
    o = payload["order"]
    assert "tracking" in o
    assert "fraud" in o
    assert "items" in o
    assert "utm" in o["tracking"]
    assert "click_ids" in o["tracking"]
    assert "event_ids" in o["tracking"]


# ---------------------------------------------------------------------------
# Sheet column coverage — every column the Apps Script writes must have a source
# ---------------------------------------------------------------------------

SHEET_COLUMNS = [
    "received_at", "public_order_id", "backend_order_id", "status", "is_test",
    "customer_name", "phone_e164", "phone_national", "items_summary",
    "subtotal_mad", "shipping_mad", "discount_mad", "total_mad", "currency", "payment_method",
    "fraud_status", "fraud_score", "fraud_reasons", "ip_country", "ip_address", "user_agent",
    "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
    "fbclid", "ttclid", "snap_click_id", "meta_event_id", "tiktok_event_id", "snap_event_id",
    "landing_page", "referrer",
]


def _extract_flat(payload: dict) -> dict:
    """Flatten the nested payload back to the sheet column names for testing coverage."""
    o = payload["order"]
    tracking = o.get("tracking", {})
    utm = tracking.get("utm", {})
    click_ids = tracking.get("click_ids", {})
    event_ids = tracking.get("event_ids", {})
    fraud = o.get("fraud", {})
    items = o.get("items", [])

    return {
        "received_at": o.get("created_at"),
        "public_order_id": o.get("public_order_id"),
        "backend_order_id": o.get("id"),
        "status": o.get("status"),
        "is_test": o.get("is_test"),
        "customer_name": o.get("customer_name"),
        "phone_e164": o.get("phone_e164"),
        "phone_national": o.get("phone_national"),
        "items_summary": "; ".join(
            f"{i['product_name_ar']} ×{i['quantity']}" for i in items
        ),
        "subtotal_mad": o.get("subtotal_mad"),
        "shipping_mad": o.get("shipping_mad"),
        "discount_mad": o.get("discount_mad"),
        "total_mad": o.get("total_mad"),
        "currency": o.get("currency"),
        "payment_method": o.get("payment_method"),
        "fraud_status": fraud.get("status"),
        "fraud_score": fraud.get("score"),
        "fraud_reasons": fraud.get("reasons"),
        "ip_country": fraud.get("ip_country"),
        "ip_address": o.get("ip_address"),
        "user_agent": o.get("user_agent"),
        "utm_source": utm.get("source"),
        "utm_medium": utm.get("medium"),
        "utm_campaign": utm.get("campaign"),
        "utm_content": utm.get("content"),
        "utm_term": utm.get("term"),
        "fbclid": click_ids.get("fbclid"),
        "ttclid": click_ids.get("ttclid"),
        "snap_click_id": click_ids.get("snap_click_id"),
        "meta_event_id": event_ids.get("meta"),
        "tiktok_event_id": event_ids.get("tiktok"),
        "snap_event_id": event_ids.get("snap"),
        "landing_page": tracking.get("landing_page"),
        "referrer": tracking.get("referrer"),
    }


def test_sheets_all_columns_covered():
    order = make_order()
    items = [make_order_item(order_id=order.id)]
    payload = build_sheets_payload(order, items)
    flat = _extract_flat(payload)
    for col in SHEET_COLUMNS:
        assert col in flat, f"Missing sheet column source: {col}"


# ---------------------------------------------------------------------------
# Value assertions
# ---------------------------------------------------------------------------


def test_sheets_payload_values():
    order = make_order(
        public_order_id="ASL-20260101-0001",
        status="approved",
        customer_name="أميمة",
        phone_e164="+212612345678",
        phone_national="0612345678",
        subtotal_mad=199,
        shipping_mad=0,
        discount_mad=0,
        total_mad=199,
        currency="MAD",
        payment_method="cod",
        fraud_status="approved",
        fraud_score=3.5,
        fraud_reasons=["nothing_suspicious"],
        ip_address="1.2.3.4",
        user_agent="Mozilla/5.0",
        utm={
            "utm_source": "instagram",
            "utm_medium": "cpc",
            "utm_campaign": "summer",
            "utm_content": None,
            "utm_term": None,
            "landing_page": "https://assel.shop/",
            "referrer": "https://instagram.com",
        },
        click_ids={"fbc": "fb.1.123.abc", "ttclid": None, "snap_click_id": None},
        pixel_event_ids={"meta": "evt-001", "tiktok": "evt-001", "snap": "evt-001"},
        maxmind_response={"ip_country": "MA"},
    )
    items = [make_order_item(order_id=order.id)]
    payload = build_sheets_payload(order, items)
    o = payload["order"]

    assert o["public_order_id"] == "ASL-20260101-0001"
    assert o["status"] == "approved"
    assert o["customer_name"] == "أميمة"
    assert o["phone_e164"] == "+212612345678"
    assert o["total_mad"] == 199.0
    assert o["fraud"]["status"] == "approved"
    assert o["fraud"]["score"] == 3.5
    assert o["fraud"]["ip_country"] == "MA"
    assert o["tracking"]["utm"]["source"] == "instagram"
    assert o["tracking"]["utm"]["medium"] == "cpc"
    assert o["tracking"]["click_ids"]["fbclid"] == "fb.1.123.abc"
    assert o["tracking"]["event_ids"]["meta"] == "evt-001"
    assert o["tracking"]["landing_page"] == "https://assel.shop/"


def test_sheets_payload_items_present():
    order = make_order()
    items = [
        make_order_item(
            product_name_ar="منتج عناية مختار قريباً",
            quantity=1,
            offer_label_ar="قطعة واحدة - تجربة",
            total_price_mad=199,
        )
    ]
    payload = build_sheets_payload(order, items)
    assert len(payload["order"]["items"]) == 1
    item = payload["order"]["items"][0]
    assert item["product_name_ar"] == "منتج عناية مختار قريباً"
    assert item["total_price_mad"] == 199.0


def test_sheets_payload_empty_tracking():
    order = make_order(utm={}, click_ids={}, pixel_event_ids={}, maxmind_response={})
    items = [make_order_item()]
    payload = build_sheets_payload(order, items)
    o = payload["order"]
    assert o["tracking"]["utm"]["source"] is None
    assert o["tracking"]["click_ids"]["fbclid"] is None
    assert o["fraud"]["ip_country"] == ""


# ---------------------------------------------------------------------------
# send_to_sheets integration stubs
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_send_to_sheets_skips_when_no_url():
    from unittest.mock import MagicMock
    from app.services.sheets import send_to_sheets

    settings = MagicMock()
    settings.google_sheets_webhook_url = ""
    order = make_order()
    items = [make_order_item()]

    result = await send_to_sheets(order, items, settings)
    assert result is False


@pytest.mark.asyncio
async def test_send_to_sheets_returns_true_on_success():
    from unittest.mock import MagicMock, AsyncMock, patch
    from app.services.sheets import send_to_sheets

    settings = MagicMock()
    settings.google_sheets_webhook_url = "https://hooks.example.com/sheets"
    settings.google_sheets_webhook_secret = "secret123"
    settings.google_sheets_timeout_seconds = 5

    order = make_order()
    items = [make_order_item()]

    mock_response = MagicMock()
    mock_response.raise_for_status = MagicMock()

    with patch("app.services.sheets.httpx.AsyncClient") as mock_client_cls:
        mock_client = AsyncMock()
        mock_client.__aenter__ = AsyncMock(return_value=mock_client)
        mock_client.__aexit__ = AsyncMock(return_value=None)
        mock_client.post = AsyncMock(return_value=mock_response)
        mock_client_cls.return_value = mock_client

        result = await send_to_sheets(order, items, settings)

    assert result is True


@pytest.mark.asyncio
async def test_send_to_sheets_returns_false_on_error():
    from unittest.mock import MagicMock, AsyncMock, patch
    import httpx
    from app.services.sheets import send_to_sheets

    settings = MagicMock()
    settings.google_sheets_webhook_url = "https://hooks.example.com/sheets"
    settings.google_sheets_webhook_secret = ""
    settings.google_sheets_timeout_seconds = 5

    order = make_order()
    items = [make_order_item()]

    with patch("app.services.sheets.httpx.AsyncClient") as mock_client_cls:
        mock_client = AsyncMock()
        mock_client.__aenter__ = AsyncMock(return_value=mock_client)
        mock_client.__aexit__ = AsyncMock(return_value=None)
        mock_client.post = AsyncMock(side_effect=httpx.ConnectError("timeout"))
        mock_client_cls.return_value = mock_client

        result = await send_to_sheets(order, items, settings)

    assert result is False
