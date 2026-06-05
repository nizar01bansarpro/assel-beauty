from pydantic import BaseModel, field_validator


class CustomerInput(BaseModel):
    name: str
    phone: str

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Customer name cannot be empty")
        return v


class CartItemInput(BaseModel):
    product_id: str
    offer_id: str
    quantity: int = 1

    @field_validator("quantity")
    @classmethod
    def quantity_positive(cls, v: int) -> int:
        if v < 1:
            raise ValueError("Quantity must be at least 1")
        return v


class CartInput(BaseModel):
    items: list[CartItemInput]

    @field_validator("items")
    @classmethod
    def items_not_empty(cls, v: list) -> list:
        if not v:
            raise ValueError("Cart must contain at least one item")
        return v


class TrackingInput(BaseModel):
    event_id: str | None = None
    fbp: str | None = None
    fbc: str | None = None
    ttclid: str | None = None
    ttp: str | None = None
    snap_click_id: str | None = None
    utm_source: str | None = None
    utm_medium: str | None = None
    utm_campaign: str | None = None
    utm_content: str | None = None
    utm_term: str | None = None
    landing_page: str | None = None
    referrer: str | None = None


class OrderCreateRequest(BaseModel):
    customer: CustomerInput
    cart: CartInput
    tracking: TrackingInput = TrackingInput()


class UpsellOffer(BaseModel):
    eligible: bool
    type: str | None = None
    price_mad: int | None = None
    expires_in_seconds: int | None = None


class OrderCreateResponse(BaseModel):
    ok: bool
    order_id: str
    public_order_id: str
    event_id: str
    total_mad: float
    currency: str = "MAD"
    is_test: bool
    upsell: UpsellOffer


class UpsellRequest(BaseModel):
    offer_id: str = "checkout_upsell_99"


class UpsellResponse(BaseModel):
    ok: bool
    order_id: str
    public_order_id: str
    total_mad: float
    currency: str = "MAD"


class OrderSummaryResponse(BaseModel):
    public_order_id: str
    status: str
    total_mad: float
    is_test: bool
    customer_name: str
