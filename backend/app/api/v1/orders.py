from __future__ import annotations

import asyncio
import uuid
from datetime import datetime, timezone
from decimal import Decimal

import structlog
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import func, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.db.database import get_db
from app.models.order import Order, OrderEvent, OrderItem
from app.schemas.order import (
    OrderCreateRequest,
    OrderCreateResponse,
    OrderSummaryResponse,
    UpsellOffer,
    UpsellRequest,
    UpsellResponse,
)
from app.services.capi import dispatch_purchase_events
from app.services.fraud import check_maxmind, check_velocity
from app.services.phone import hash_phone_sha256, is_test_phone, normalize_moroccan_phone
from app.services.pricing import OFFERS, recalculate_cart
from app.services.sheets import send_to_sheets

router = APIRouter(tags=["orders"])
logger = structlog.get_logger(__name__)

_UPSELL_OFFER_ID = "checkout_upsell_99"
_UPSELL_WINDOW_SECONDS = 300


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


async def _generate_public_order_id(
    db: AsyncSession,
    prefix: str,
    date_str: str,
    *,
    max_retries: int = 5,
) -> str:
    """
    Generate the next ASL-YYYYMMDD-NNNN order ID for the given date.
    Retries on the rare race condition where two concurrent inserts
    land on the same counter (unique constraint on public_order_id catches it).
    """
    pattern = f"{prefix}-{date_str}-%"
    result = await db.execute(
        select(func.count(Order.id)).where(Order.public_order_id.like(pattern))
    )
    count = (result.scalar() or 0)
    return f"{prefix}-{date_str}-{count + 1:04d}"


def _client_ip(request: Request) -> str:
    forwarded_for = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    return request.client.host if request.client else "0.0.0.0"


# ---------------------------------------------------------------------------
# POST /api/v1/orders
# ---------------------------------------------------------------------------


@router.post(
    "/orders",
    response_model=OrderCreateResponse,
    status_code=201,
    summary="Create a new COD order",
)
async def create_order(
    body: OrderCreateRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> OrderCreateResponse:
    ip = _client_ip(request)
    user_agent = request.headers.get("User-Agent", "")

    # ── 1. Normalize phone ────────────────────────────────────────────────
    try:
        phone_e164, phone_national = normalize_moroccan_phone(body.customer.phone)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    # ── 2. Test whitelist ─────────────────────────────────────────────────
    is_test = is_test_phone(body.customer.phone)

    # ── 3. Server-side cart recalculation ─────────────────────────────────
    try:
        cart = recalculate_cart(
            [
                {
                    "product_id": item.product_id,
                    "offer_id": item.offer_id,
                    "quantity": item.quantity,
                }
                for item in body.cart.items
            ]
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    # ── 4. Velocity checks (skip for test phones) ─────────────────────────
    velocity_violations: list[str] = []
    if not is_test:
        velocity_violations = await check_velocity(db, phone_e164, ip, settings)

    # ── 5. MaxMind fraud check (skip for test phones) ─────────────────────
    if is_test:
        fraud_result = {
            "status": "test_bypass",
            "score": None,
            "reasons": [],
            "raw_response": {},
        }
    elif settings.maxmind_account_id and settings.maxmind_license_key:
        fraud_result = await check_maxmind(
            ip=ip,
            phone_e164=phone_e164,
            total_mad=cart["total_mad"],
            order_amount=cart["total_mad"],
            referrer=body.tracking.referrer,
            settings=settings,
        )
    else:
        status_on_skip = (
            "maxmind_unavailable_approved"
            if settings.maxmind_fail_mode == "approve"
            else "maxmind_unavailable_held"
        )
        fraud_result = {
            "status": status_on_skip,
            "score": None,
            "reasons": [],
            "raw_response": {},
        }

    fraud_status: str = fraud_result["status"]

    # Velocity violations escalate an approved status to held
    if velocity_violations:
        fraud_result["reasons"] = fraud_result.get("reasons", []) + velocity_violations
        if fraud_status in {"approved", "maxmind_unavailable_approved"}:
            fraud_status = "held_manual_review"

    # ── 6. Hard reject ────────────────────────────────────────────────────
    if fraud_status.startswith("rejected_"):
        raise HTTPException(
            status_code=422,
            detail={"code": fraud_status, "message": "Order could not be completed"},
        )

    # ── 7. Determine order status ─────────────────────────────────────────
    is_held = fraud_status in {
        "held_manual_review",
        "maxmind_unavailable_held",
    }
    order_status = "held" if (is_held and not is_test) else "approved"

    # ── 8. Build DB records ───────────────────────────────────────────────
    phone_sha256 = hash_phone_sha256(phone_e164)
    event_id = body.tracking.event_id or str(uuid.uuid4())
    today = datetime.now(timezone.utc).strftime("%Y%m%d")

    public_order_id = await _generate_public_order_id(db, settings.order_public_id_prefix, today)

    order = Order(
        public_order_id=public_order_id,
        status=order_status,
        customer_name=body.customer.name.strip(),
        phone_e164=phone_e164,
        phone_national=phone_national,
        phone_sha256=phone_sha256,
        payment_method="cod",
        subtotal_mad=Decimal(str(cart["subtotal_mad"])),
        shipping_mad=Decimal("0"),
        discount_mad=Decimal("0"),
        total_mad=Decimal(str(cart["total_mad"])),
        currency=settings.currency,
        is_test=is_test,
        fraud_status=fraud_status,
        fraud_score=fraud_result.get("score"),
        fraud_reasons=fraud_result.get("reasons"),
        maxmind_response=fraud_result.get("raw_response"),
        utm={
            "utm_source": body.tracking.utm_source,
            "utm_medium": body.tracking.utm_medium,
            "utm_campaign": body.tracking.utm_campaign,
            "utm_content": body.tracking.utm_content,
            "utm_term": body.tracking.utm_term,
            "landing_page": body.tracking.landing_page,
            "referrer": body.tracking.referrer,
        },
        click_ids={
            "fbc": body.tracking.fbc,
            "ttclid": body.tracking.ttclid,
            "snap_click_id": body.tracking.snap_click_id,
        },
        pixel_event_ids={
            "meta": event_id,
            "tiktok": event_id,
            "snap": event_id,
        },
        ip_address=ip,
        user_agent=user_agent,
        sheet_sync_status="pending",
    )

    db.add(order)

    for line in cart["line_items"]:
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=line["product_id"],
                product_slug=line["product_slug"],
                product_name_ar=line["product_name_ar"],
                offer_id=line["offer_id"],
                offer_label_ar=line["offer_label_ar"],
                quantity=line["quantity"],
                unit_price_mad=Decimal(str(line["unit_price_mad"])),
                total_price_mad=Decimal(str(line["total_price_mad"])),
                is_upsell=line["is_upsell"],
            )
        )

    db.add(
        OrderEvent(
            order_id=order.id,
            event_type="order_created",
            payload={
                "fraud_status": fraud_status,
                "fraud_score": fraud_result.get("score"),
                "is_test": is_test,
                "velocity_violations": velocity_violations,
            },
        )
    )

    # ── 9. Persist (with retry on public_order_id collision) ─────────────
    for attempt in range(5):
        try:
            await db.flush()
            break
        except IntegrityError:
            await db.rollback()
            if attempt == 4:
                raise
            today = datetime.now(timezone.utc).strftime("%Y%m%d")
            public_order_id = await _generate_public_order_id(
                db, settings.order_public_id_prefix, today
            )
            order.public_order_id = public_order_id

    structlog.contextvars.bind_contextvars(
        order_id=str(order.id),
        public_order_id=public_order_id,
    )
    logger.info("order_created", status=order_status, is_test=is_test, total=cart["total_mad"])

    # ── 10. Async side effects (sheets + CAPI) – never block checkout ─────
    items_for_capi = [
        {
            "product_id": line["product_id"],
            "quantity": line["quantity"],
            "unit_price_mad": line["unit_price_mad"],
        }
        for line in cart["line_items"]
    ]
    page_url = body.tracking.landing_page or settings.frontend_url

    should_fire_capi = is_test and settings.track_test_orders or (
        not is_test and order_status == "approved"
    )

    async def _side_effects() -> None:
        sheet_ok = await send_to_sheets(order, list(order.items), settings)
        sync_status = "synced" if sheet_ok else "failed"
        sync_error = None if sheet_ok else "webhook_error"

        order.sheet_sync_status = sync_status
        order.sheet_sync_error = sync_error

        if should_fire_capi:
            await dispatch_purchase_events(
                event_id=event_id,
                order_id=str(order.id),
                total_mad=float(order.total_mad),
                items=items_for_capi,
                phone_e164=phone_e164,
                ip=ip,
                user_agent=user_agent,
                fbp=body.tracking.fbp,
                fbc=body.tracking.fbc,
                ttclid=body.tracking.ttclid,
                ttp=body.tracking.ttp,
                snap_click_id=body.tracking.snap_click_id,
                page_url=page_url,
                settings=settings,
            )

    asyncio.create_task(_side_effects())

    # ── 11. Upsell eligibility ────────────────────────────────────────────
    upsell_offer = OFFERS.get(_UPSELL_OFFER_ID)
    upsell = UpsellOffer(
        eligible=order_status == "approved",
        type=_UPSELL_OFFER_ID if order_status == "approved" else None,
        price_mad=upsell_offer["price_mad"] if upsell_offer and order_status == "approved" else None,
        expires_in_seconds=_UPSELL_WINDOW_SECONDS if order_status == "approved" else None,
    )

    return OrderCreateResponse(
        ok=True,
        order_id=str(order.id),
        public_order_id=public_order_id,
        event_id=event_id,
        total_mad=float(order.total_mad),
        currency=settings.currency,
        is_test=is_test,
        upsell=upsell,
    )


# ---------------------------------------------------------------------------
# POST /api/v1/orders/{order_id}/upsell
# ---------------------------------------------------------------------------


@router.post(
    "/orders/{order_id}/upsell",
    response_model=UpsellResponse,
    summary="Accept an upsell offer for an existing order",
)
async def accept_upsell(
    order_id: str,
    body: UpsellRequest,
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> UpsellResponse:
    # ── Find order ────────────────────────────────────────────────────────
    try:
        order_uuid = uuid.UUID(order_id)
    except ValueError:
        raise HTTPException(status_code=404, detail="Order not found")

    result = await db.execute(select(Order).where(Order.id == order_uuid))
    order = result.scalar_one_or_none()
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status not in {"approved", "test_bypass"} and not order.is_test:
        raise HTTPException(
            status_code=409,
            detail=f"Order is not eligible for upsell (status={order.status})",
        )

    # ── Validate upsell offer ─────────────────────────────────────────────
    if body.offer_id not in OFFERS:
        raise HTTPException(status_code=422, detail=f"Unknown offer: {body.offer_id}")

    offer = OFFERS[body.offer_id]
    if not offer["is_upsell"]:
        raise HTTPException(status_code=422, detail="Offer is not an upsell offer")

    # Check if this upsell was already added
    existing_upsell_result = await db.execute(
        select(OrderItem).where(
            OrderItem.order_id == order.id,
            OrderItem.is_upsell == True,  # noqa: E712
            OrderItem.offer_id == body.offer_id,
        )
    )
    if existing_upsell_result.scalar_one_or_none() is not None:
        raise HTTPException(status_code=409, detail="Upsell already applied to this order")

    # ── Add upsell item ───────────────────────────────────────────────────
    from app.services.pricing import PRODUCTS

    product_id = list(PRODUCTS.keys())[0] if PRODUCTS else "upsell"
    product = PRODUCTS.get(product_id, {})

    upsell_price = Decimal(str(offer["price_mad"]))

    upsell_item = OrderItem(
        order_id=order.id,
        product_id=product_id,
        product_slug=product.get("slug", "upsell"),
        product_name_ar=product.get("name_ar", "إضافة خاصة"),
        offer_id=body.offer_id,
        offer_label_ar=offer["label_ar"],
        quantity=offer["quantity"],
        unit_price_mad=upsell_price,
        total_price_mad=upsell_price,
        is_upsell=True,
    )
    db.add(upsell_item)

    order.total_mad = order.total_mad + upsell_price

    db.add(
        OrderEvent(
            order_id=order.id,
            event_type="upsell_accepted",
            payload={"offer_id": body.offer_id, "price_mad": float(upsell_price)},
        )
    )

    await db.flush()

    # Forward update to Sheets async
    async def _sheets_update() -> None:
        await send_to_sheets(order, list(order.items), settings)

    asyncio.create_task(_sheets_update())

    logger.info(
        "upsell_accepted",
        order_id=order_id,
        offer_id=body.offer_id,
        new_total=float(order.total_mad),
    )

    return UpsellResponse(
        ok=True,
        order_id=str(order.id),
        public_order_id=order.public_order_id,
        total_mad=float(order.total_mad),
        currency=order.currency,
    )


# ---------------------------------------------------------------------------
# GET /api/v1/orders/{public_order_id}
# ---------------------------------------------------------------------------


@router.get(
    "/orders/{public_order_id}",
    response_model=OrderSummaryResponse,
    summary="Get order summary for the thank-you page",
)
async def get_order(
    public_order_id: str,
    db: AsyncSession = Depends(get_db),
) -> OrderSummaryResponse:
    result = await db.execute(
        select(Order).where(Order.public_order_id == public_order_id)
    )
    order = result.scalar_one_or_none()
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    return OrderSummaryResponse(
        public_order_id=order.public_order_id,
        status=order.status,
        total_mad=float(order.total_mad),
        is_test=order.is_test,
        customer_name=order.customer_name,
    )
