"""Initial schema: orders, order_items, order_events

Revision ID: 001
Revises:
Create Date: 2026-06-03

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # gen_random_uuid() is built-in since PostgreSQL 13 — no extension needed.
    op.create_table(
        "orders",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
            nullable=False,
        ),
        sa.Column("public_order_id", sa.String(50), nullable=False),
        sa.Column("status", sa.String(50), nullable=False, server_default="new"),
        sa.Column("customer_name", sa.String(255), nullable=False),
        sa.Column("phone_e164", sa.String(20), nullable=False),
        sa.Column("phone_national", sa.String(20), nullable=False),
        sa.Column("phone_sha256", sa.String(64), nullable=False),
        sa.Column("payment_method", sa.String(50), nullable=False, server_default="cod"),
        sa.Column("subtotal_mad", sa.Numeric(10, 2), nullable=False),
        sa.Column("shipping_mad", sa.Numeric(10, 2), nullable=False, server_default="0"),
        sa.Column("discount_mad", sa.Numeric(10, 2), nullable=False, server_default="0"),
        sa.Column("total_mad", sa.Numeric(10, 2), nullable=False),
        sa.Column("currency", sa.String(10), nullable=False, server_default="MAD"),
        sa.Column("is_test", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("fraud_status", sa.String(100), nullable=True),
        sa.Column("fraud_score", sa.Float(), nullable=True),
        sa.Column("fraud_reasons", postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column("maxmind_response", postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column("utm", postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column("click_ids", postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column("pixel_event_ids", postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column("ip_address", sa.String(50), nullable=True),
        sa.Column("user_agent", sa.String(500), nullable=True),
        sa.Column("sheet_sync_status", sa.String(50), nullable=True),
        sa.Column("sheet_sync_error", sa.String(500), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("NOW()"),
        ),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_orders_public_order_id", "orders", ["public_order_id"], unique=True)
    op.create_index("ix_orders_phone_e164", "orders", ["phone_e164"])
    op.create_index("ix_orders_ip_address", "orders", ["ip_address"])
    op.create_index("ix_orders_created_at", "orders", ["created_at"])

    op.create_table(
        "order_items",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
            nullable=False,
        ),
        sa.Column(
            "order_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("orders.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("product_id", sa.String(100), nullable=False),
        sa.Column("product_slug", sa.String(255), nullable=False),
        sa.Column("product_name_ar", sa.String(500), nullable=False),
        sa.Column("offer_id", sa.String(100), nullable=False),
        sa.Column("offer_label_ar", sa.String(500), nullable=False),
        sa.Column("quantity", sa.Integer(), nullable=False),
        sa.Column("unit_price_mad", sa.Numeric(10, 2), nullable=False),
        sa.Column("total_price_mad", sa.Numeric(10, 2), nullable=False),
        sa.Column("is_upsell", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("NOW()"),
        ),
    )
    op.create_index("ix_order_items_order_id", "order_items", ["order_id"])

    op.create_table(
        "order_events",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
            nullable=False,
        ),
        sa.Column(
            "order_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("orders.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("event_type", sa.String(100), nullable=False),
        sa.Column("payload", postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("NOW()"),
        ),
    )
    op.create_index("ix_order_events_order_id", "order_events", ["order_id"])


def downgrade() -> None:
    op.drop_table("order_events")
    op.drop_table("order_items")
    op.drop_table("orders")
