from decimal import Decimal

# ---------------------------------------------------------------------------
# Product catalog – hardcoded for launch; move to DB when ready.
# Status values: "active" | "coming_soon" | "discontinued"
# ---------------------------------------------------------------------------
PRODUCTS: dict[str, dict] = {
    "coming_soon_1": {
        "slug": "coming-soon-1",
        "status": "coming_soon",
        "name_ar": "منتج عناية مختار قريباً",
    },
    "coming_soon_2": {
        "slug": "coming-soon-2",
        "status": "coming_soon",
        "name_ar": "منتج تجميل مميز قريباً",
    },
    "coming_soon_3": {
        "slug": "coming-soon-3",
        "status": "coming_soon",
        "name_ar": "اختيار جديد للجمال قريباً",
    },
}

# ---------------------------------------------------------------------------
# Offer catalog – each offer is a purchasable bundle.
# price_mad  = total price of the offer (not per unit).
# quantity   = number of physical units bundled in the offer.
# ---------------------------------------------------------------------------
OFFERS: dict[str, dict] = {
    "default_1": {
        "label_ar": "قطعة واحدة - تجربة",
        "quantity": 1,
        "price_mad": 199,
        "is_upsell": False,
    },
    "default_2": {
        "label_ar": "قطعتان - قيمة أفضل",
        "quantity": 2,
        "price_mad": 279,
        "is_upsell": False,
    },
    "default_3": {
        "label_ar": "ثلاث قطع - التوفير الأعلى",
        "quantity": 3,
        "price_mad": 349,
        "is_upsell": False,
    },
    "checkout_upsell_99": {
        "label_ar": "إضافة خاصة - 99 درهم",
        "quantity": 1,
        "price_mad": 99,
        "is_upsell": True,
    },
}


def recalculate_cart(items: list[dict]) -> dict:
    """
    Server-side cart recalculation. Never trusts frontend-supplied prices.

    Parameters
    ----------
    items : list of {"product_id": str, "offer_id": str, "quantity": int}
        quantity = how many times to apply this offer.

    Returns
    -------
    {
        "line_items": [...],
        "subtotal_mad": float,
        "total_mad": float,   # subtotal only; shipping/discount applied by caller
    }

    Raises ValueError for coming_soon products or unknown product/offer IDs.
    """
    line_items: list[dict] = []
    subtotal = Decimal("0")

    for item in items:
        product_id: str = item["product_id"]
        offer_id: str = item["offer_id"]
        quantity: int = int(item.get("quantity", 1))

        if product_id not in PRODUCTS:
            raise ValueError(f"Unknown product: {product_id}")

        product = PRODUCTS[product_id]
        if product["status"] == "coming_soon":
            raise ValueError(
                f"Product '{product_id}' is coming_soon and cannot be ordered yet"
            )
        if product["status"] != "active":
            raise ValueError(
                f"Product '{product_id}' is not available (status={product['status']})"
            )

        if offer_id not in OFFERS:
            raise ValueError(f"Unknown offer: {offer_id}")

        offer = OFFERS[offer_id]
        offer_price = Decimal(str(offer["price_mad"]))
        bundle_qty = offer["quantity"]
        offer_total = offer_price * quantity
        subtotal += offer_total

        unit_price = offer_price / Decimal(str(bundle_qty))

        line_items.append(
            {
                "product_id": product_id,
                "product_slug": product["slug"],
                "product_name_ar": product["name_ar"],
                "offer_id": offer_id,
                "offer_label_ar": offer["label_ar"],
                "quantity": bundle_qty * quantity,
                "unit_price_mad": float(unit_price),
                "total_price_mad": float(offer_total),
                "is_upsell": offer["is_upsell"],
            }
        )

    return {
        "line_items": line_items,
        "subtotal_mad": float(subtotal),
        "total_mad": float(subtotal),
    }
