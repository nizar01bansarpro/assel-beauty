import hashlib
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.services.phone import hash_phone_sha256, phone_digits_only


# ---------------------------------------------------------------------------
# Hashing helpers
# ---------------------------------------------------------------------------


def test_meta_phone_hash():
    e164 = "+212612345678"
    hashed = hash_phone_sha256(e164)
    expected = hashlib.sha256(e164.lower().encode()).hexdigest()
    assert hashed == expected


def test_meta_phone_hash_lowercase():
    """hash_phone_sha256 always lowercases before hashing."""
    e164 = "+212612345678"
    assert hash_phone_sha256(e164) == hash_phone_sha256(e164.lower())


def test_snap_phone_digits():
    e164 = "+212612345678"
    digits = phone_digits_only(e164)
    assert digits == "212612345678"


def test_snap_phone_digits_no_plus():
    e164 = "212612345678"
    digits = phone_digits_only(e164)
    assert digits == "212612345678"


def test_snap_phone_hash():
    e164 = "+212612345678"
    digits = phone_digits_only(e164)
    hashed = hashlib.sha256(digits.encode()).hexdigest()
    assert len(hashed) == 64
    assert hashed != hash_phone_sha256(e164)  # different from Meta hash (different input)


def test_hash_length():
    assert len(hash_phone_sha256("+212612345678")) == 64


def test_hash_deterministic():
    e164 = "+212777307387"
    assert hash_phone_sha256(e164) == hash_phone_sha256(e164)


# ---------------------------------------------------------------------------
# Meta CAPI
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_meta_capi_dry_run():
    from app.services.meta_capi import send_meta_purchase

    settings = MagicMock()
    settings.tracking_dry_run = True

    result = await send_meta_purchase(
        event_id="evt-001",
        order_id="order-123",
        total_mad=199.0,
        items=[{"product_id": "p1", "quantity": 1, "unit_price_mad": 199}],
        phone_e164="+212612345678",
        ip="1.2.3.4",
        user_agent="Mozilla/5.0",
        fbp=None,
        fbc=None,
        event_source_url="https://assel.shop/",
        settings=settings,
    )
    assert result is True


@pytest.mark.asyncio
async def test_meta_capi_not_configured():
    from app.services.meta_capi import send_meta_purchase

    settings = MagicMock()
    settings.tracking_dry_run = False
    settings.meta_pixel_id = ""
    settings.meta_access_token = ""

    result = await send_meta_purchase(
        event_id="evt-001",
        order_id="order-123",
        total_mad=199.0,
        items=[],
        phone_e164="+212612345678",
        ip="1.2.3.4",
        user_agent="",
        fbp=None,
        fbc=None,
        event_source_url="https://assel.shop/",
        settings=settings,
    )
    assert result is False


# ---------------------------------------------------------------------------
# TikTok CAPI
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_tiktok_capi_dry_run():
    from app.services.tiktok_capi import send_tiktok_purchase

    settings = MagicMock()
    settings.tracking_dry_run = True

    result = await send_tiktok_purchase(
        event_id="evt-002",
        order_id="order-123",
        total_mad=199.0,
        items=[],
        phone_e164="+212612345678",
        ip="1.2.3.4",
        user_agent="",
        ttclid=None,
        ttp=None,
        page_url="https://assel.shop/",
        settings=settings,
    )
    assert result is True


# ---------------------------------------------------------------------------
# Snap CAPI
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_snap_capi_dry_run():
    from app.services.snap_capi import send_snap_purchase

    settings = MagicMock()
    settings.tracking_dry_run = True

    result = await send_snap_purchase(
        event_id="evt-003",
        order_id="order-123",
        total_mad=199.0,
        items=[],
        phone_e164="+212612345678",
        ip="1.2.3.4",
        user_agent="",
        snap_click_id=None,
        page_url="https://assel.shop/",
        settings=settings,
    )
    assert result is True


# ---------------------------------------------------------------------------
# CAPI orchestrator
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_dispatch_all_platforms_called():
    from app.services.capi import dispatch_purchase_events

    settings = MagicMock()
    settings.meta_capi_enabled = True
    settings.tiktok_capi_enabled = True
    settings.snap_capi_enabled = True
    settings.tracking_dry_run = True

    result = await dispatch_purchase_events(
        event_id="evt-999",
        order_id="order-abc",
        total_mad=199.0,
        items=[],
        phone_e164="+212612345678",
        ip="1.2.3.4",
        user_agent="",
        fbp=None,
        fbc=None,
        ttclid=None,
        ttp=None,
        snap_click_id=None,
        page_url="https://assel.shop/",
        settings=settings,
    )

    assert "meta" in result
    assert "tiktok" in result
    assert "snap" in result
    assert result["meta"] is True
    assert result["tiktok"] is True
    assert result["snap"] is True


@pytest.mark.asyncio
async def test_dispatch_no_platforms():
    from app.services.capi import dispatch_purchase_events

    settings = MagicMock()
    settings.meta_capi_enabled = False
    settings.tiktok_capi_enabled = False
    settings.snap_capi_enabled = False

    result = await dispatch_purchase_events(
        event_id="evt-000",
        order_id="order-abc",
        total_mad=199.0,
        items=[],
        phone_e164="+212612345678",
        ip="1.2.3.4",
        user_agent="",
        fbp=None,
        fbc=None,
        ttclid=None,
        ttp=None,
        snap_click_id=None,
        page_url="https://assel.shop/",
        settings=settings,
    )

    assert result == {}


@pytest.mark.asyncio
async def test_dispatch_handles_platform_failure():
    """A platform exception is caught and recorded as False, not propagated."""
    from app.services.capi import dispatch_purchase_events

    settings = MagicMock()
    settings.meta_capi_enabled = True
    settings.tiktok_capi_enabled = False
    settings.snap_capi_enabled = False
    settings.tracking_dry_run = False
    settings.meta_pixel_id = "pixel_123"
    settings.meta_access_token = "token_abc"
    settings.meta_api_version = "v20.0"

    with patch("app.services.capi.send_meta_purchase", side_effect=RuntimeError("boom")):
        result = await dispatch_purchase_events(
            event_id="evt-err",
            order_id="order-abc",
            total_mad=199.0,
            items=[],
            phone_e164="+212612345678",
            ip="1.2.3.4",
            user_agent="",
            fbp=None,
            fbc=None,
            ttclid=None,
            ttp=None,
            snap_click_id=None,
            page_url="https://assel.shop/",
            settings=settings,
        )

    assert result["meta"] is False
