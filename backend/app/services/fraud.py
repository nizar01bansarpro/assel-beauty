from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import TYPE_CHECKING

import httpx
import structlog

if TYPE_CHECKING:
    from sqlalchemy.ext.asyncio import AsyncSession

    from app.core.config import Settings

logger = structlog.get_logger(__name__)

MAXMIND_INSIGHTS_URL = "https://minfraud.maxmind.com/minfraud/v2.0/insights"

# ---------------------------------------------------------------------------
# Pure decision function – tested independently from the HTTP call.
# ---------------------------------------------------------------------------


def decide_fraud_status(
    risk_score: float,
    country: str,
    is_anonymous: bool = False,
    is_vpn: bool = False,
    is_proxy: bool = False,
    is_tor: bool = False,
    is_hosting: bool = False,
    approve_below: float = 10.0,
    hold_below: float = 60.0,
    reject_anonymizer: bool = True,
    require_country: str = "MA",
) -> str:
    """
    Pure function that maps MaxMind signals to a fraud status string.

    Returns one of:
      approved | held_manual_review | rejected_high_risk
      rejected_non_morocco | rejected_anonymizer
    """
    if country != require_country:
        return "rejected_non_morocco"

    if reject_anonymizer and (is_anonymous or is_vpn or is_proxy or is_tor):
        return "rejected_anonymizer"

    if risk_score < approve_below:
        return "approved"
    elif risk_score < hold_below:
        return "held_manual_review"
    else:
        return "rejected_high_risk"


# ---------------------------------------------------------------------------
# MaxMind HTTP call
# ---------------------------------------------------------------------------


async def check_maxmind(
    ip: str,
    phone_e164: str,
    total_mad: float,
    order_amount: float,
    referrer: str | None,
    settings: "Settings",
) -> dict:
    """
    Call MaxMind minFraud Insights and return a structured fraud decision dict.

    Never raises – on network failure, applies MAXMIND_FAIL_MODE.

    Returns:
        {
            "status": str,
            "score": float | None,
            "reasons": list[str],
            "raw_response": dict,
        }
    """
    from app.services.phone import hash_phone_sha256

    phone_hash = hash_phone_sha256(phone_e164)

    payload = {
        "device": {"ip_address": ip},
        "account": {"user_id": phone_hash},
        "billing": {"phone_number": phone_e164.lstrip("+")},
        "order": {
            "amount": order_amount,
            "currency": "MAD",
            "referrer_uri": referrer or "",
        },
    }

    try:
        async with httpx.AsyncClient(timeout=settings.maxmind_timeout_seconds) as client:
            response = await client.post(
                MAXMIND_INSIGHTS_URL,
                json=payload,
                auth=(settings.maxmind_account_id, settings.maxmind_license_key),
            )
            response.raise_for_status()
            data = response.json()
    except Exception as exc:
        logger.warning("maxmind_unavailable", error=str(exc))
        fail_status = (
            "maxmind_unavailable_approved"
            if settings.maxmind_fail_mode == "approve"
            else "maxmind_unavailable_held"
        )
        return {"status": fail_status, "score": None, "reasons": ["maxmind_unavailable"], "raw_response": {}}

    risk_score: float = data.get("risk_score", 100.0)
    ip_data: dict = data.get("ip_address", {})
    country: str = ip_data.get("country", {}).get("iso_code", "")
    traits: dict = ip_data.get("traits", {})

    is_anonymous = traits.get("is_anonymous", False)
    is_vpn = traits.get("is_anonymous_vpn", False)
    is_proxy = traits.get("is_public_proxy", False)
    is_tor = traits.get("is_tor", False)
    is_hosting = traits.get("is_hosting_provider", False)

    status = decide_fraud_status(
        risk_score=risk_score,
        country=country,
        is_anonymous=is_anonymous,
        is_vpn=is_vpn,
        is_proxy=is_proxy,
        is_tor=is_tor,
        is_hosting=is_hosting,
        approve_below=settings.fraud_approve_risk_below,
        hold_below=settings.fraud_hold_risk_below,
        reject_anonymizer=settings.fraud_reject_anonymizer,
        require_country=settings.fraud_require_country,
    )

    reasons: list[str] = []
    if is_tor:
        reasons.append("tor_exit_node")
    if is_vpn:
        reasons.append("anonymous_vpn")
    if is_proxy:
        reasons.append("public_proxy")
    if is_anonymous:
        reasons.append("anonymous_ip")
    if is_hosting:
        reasons.append("hosting_provider")
    if country and country != settings.fraud_require_country:
        reasons.append(f"non_moroccan_ip:{country}")

    # Redact sensitive fields before storing
    safe_response = {
        "risk_score": risk_score,
        "ip_country": country,
        "traits": {
            "is_anonymous": is_anonymous,
            "is_vpn": is_vpn,
            "is_proxy": is_proxy,
            "is_tor": is_tor,
            "is_hosting": is_hosting,
        },
    }

    return {
        "status": status,
        "score": risk_score,
        "reasons": reasons,
        "raw_response": safe_response,
    }


# ---------------------------------------------------------------------------
# Velocity checks
# ---------------------------------------------------------------------------


async def check_velocity(
    db: "AsyncSession",
    phone_e164: str,
    ip: str,
    settings: "Settings",
) -> list[str]:
    """
    Check order frequency per phone (last 24 h) and per IP (last 1 h).
    Returns a list of human-readable violation strings (empty = no violations).
    """
    from sqlalchemy import func, select

    from app.models.order import Order

    violations: list[str] = []
    now = datetime.now(timezone.utc)

    # Phone velocity: max orders per day
    phone_cutoff = now - timedelta(hours=24)
    phone_count_result = await db.execute(
        select(func.count(Order.id)).where(
            Order.phone_e164 == phone_e164,
            Order.created_at >= phone_cutoff,
            Order.is_test == False,  # noqa: E712
        )
    )
    phone_count = phone_count_result.scalar() or 0
    if phone_count >= settings.rate_limit_order_per_phone_day:
        violations.append(
            f"velocity_phone_day:{phone_count} orders in last 24h (max {settings.rate_limit_order_per_phone_day})"
        )

    # IP velocity: max orders per hour
    ip_cutoff = now - timedelta(hours=1)
    ip_count_result = await db.execute(
        select(func.count(Order.id)).where(
            Order.ip_address == ip,
            Order.created_at >= ip_cutoff,
            Order.is_test == False,  # noqa: E712
        )
    )
    ip_count = ip_count_result.scalar() or 0
    if ip_count >= settings.rate_limit_order_per_ip_hour:
        violations.append(
            f"velocity_ip_hour:{ip_count} orders in last 1h (max {settings.rate_limit_order_per_ip_hour})"
        )

    return violations
