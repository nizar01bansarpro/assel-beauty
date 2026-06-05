from unittest.mock import patch

import pytest

from app.services.pricing import OFFERS, PRODUCTS, recalculate_cart

# ---------------------------------------------------------------------------
# coming_soon guard
# ---------------------------------------------------------------------------


def test_reject_coming_soon_1():
    with pytest.raises(ValueError, match="coming_soon"):
        recalculate_cart([{"product_id": "coming_soon_1", "offer_id": "default_1", "quantity": 1}])


def test_reject_coming_soon_2():
    with pytest.raises(ValueError, match="coming_soon"):
        recalculate_cart([{"product_id": "coming_soon_2", "offer_id": "default_2", "quantity": 1}])


def test_reject_unknown_product():
    with pytest.raises(ValueError, match="Unknown product"):
        recalculate_cart([{"product_id": "nonexistent_xyz", "offer_id": "default_1", "quantity": 1}])


def test_reject_unknown_offer():
    active_products = {
        **PRODUCTS,
        "test_active_1": {"slug": "test-active-1", "status": "active", "name_ar": "منتج نشط"},
    }
    with patch("app.services.pricing.PRODUCTS", active_products):
        with pytest.raises(ValueError, match="Unknown offer"):
            recalculate_cart([{"product_id": "test_active_1", "offer_id": "nonexistent_offer", "quantity": 1}])


# ---------------------------------------------------------------------------
# Active product pricing
# ---------------------------------------------------------------------------


ACTIVE_PRODUCTS = {
    **PRODUCTS,
    "test_active_1": {"slug": "test-active-1", "status": "active", "name_ar": "منتج نشط للاختبار"},
}


def test_active_product_single_unit_price():
    with patch("app.services.pricing.PRODUCTS", ACTIVE_PRODUCTS):
        result = recalculate_cart([{"product_id": "test_active_1", "offer_id": "default_1", "quantity": 1}])
    assert result["subtotal_mad"] == 199.0
    assert result["total_mad"] == 199.0
    assert len(result["line_items"]) == 1
    line = result["line_items"][0]
    assert line["quantity"] == 1
    assert line["unit_price_mad"] == 199.0
    assert line["total_price_mad"] == 199.0
    assert line["is_upsell"] is False


def test_active_product_double_pack_price():
    with patch("app.services.pricing.PRODUCTS", ACTIVE_PRODUCTS):
        result = recalculate_cart([{"product_id": "test_active_1", "offer_id": "default_2", "quantity": 1}])
    assert result["subtotal_mad"] == 279.0
    assert result["total_mad"] == 279.0
    line = result["line_items"][0]
    assert line["quantity"] == 2  # offer bundles 2 units
    assert line["total_price_mad"] == 279.0


def test_active_product_triple_pack_price():
    with patch("app.services.pricing.PRODUCTS", ACTIVE_PRODUCTS):
        result = recalculate_cart([{"product_id": "test_active_1", "offer_id": "default_3", "quantity": 1}])
    assert result["subtotal_mad"] == 349.0
    line = result["line_items"][0]
    assert line["quantity"] == 3


def test_upsell_offer_price():
    with patch("app.services.pricing.PRODUCTS", ACTIVE_PRODUCTS):
        result = recalculate_cart([{"product_id": "test_active_1", "offer_id": "checkout_upsell_99", "quantity": 1}])
    assert result["subtotal_mad"] == 99.0
    assert result["line_items"][0]["is_upsell"] is True


def test_multiple_items_in_cart():
    with patch("app.services.pricing.PRODUCTS", ACTIVE_PRODUCTS):
        result = recalculate_cart([
            {"product_id": "test_active_1", "offer_id": "default_1", "quantity": 1},
            {"product_id": "test_active_1", "offer_id": "checkout_upsell_99", "quantity": 1},
        ])
    assert result["subtotal_mad"] == 199.0 + 99.0
    assert len(result["line_items"]) == 2


def test_product_name_ar_in_line_item():
    with patch("app.services.pricing.PRODUCTS", ACTIVE_PRODUCTS):
        result = recalculate_cart([{"product_id": "test_active_1", "offer_id": "default_1", "quantity": 1}])
    assert result["line_items"][0]["product_name_ar"] == "منتج نشط للاختبار"


def test_product_slug_in_line_item():
    with patch("app.services.pricing.PRODUCTS", ACTIVE_PRODUCTS):
        result = recalculate_cart([{"product_id": "test_active_1", "offer_id": "default_1", "quantity": 1}])
    assert result["line_items"][0]["product_slug"] == "test-active-1"
