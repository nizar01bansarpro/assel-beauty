from __future__ import annotations

import asyncio
from typing import TYPE_CHECKING

import structlog

from app.services.meta_capi import send_meta_purchase
from app.services.snap_capi import send_snap_purchase
from app.services.tiktok_capi import send_tiktok_purchase

if TYPE_CHECKING:
    from app.core.config import Settings

logger = structlog.get_logger(__name__)


async def dispatch_purchase_events(
    *,
    event_id: str,
    order_id: str,
    total_mad: float,
    items: list[dict],
    phone_e164: str,
    ip: str,
    user_agent: str,
    fbp: str | None,
    fbc: str | None,
    ttclid: str | None,
    ttp: str | None,
    snap_click_id: str | None,
    page_url: str,
    settings: "Settings",
) -> dict[str, bool]:
    """
    Orchestrate Purchase event dispatch to all enabled CAPI platforms.

    All platforms run concurrently. Individual failures are isolated and logged.
    Never raises – caller can fire-and-forget.

    Returns a dict of {platform: success_bool} for observability.
    """
    tasks: list = []
    platforms: list[str] = []

    if settings.meta_capi_enabled:
        tasks.append(
            send_meta_purchase(
                event_id=event_id,
                order_id=order_id,
                total_mad=total_mad,
                items=items,
                phone_e164=phone_e164,
                ip=ip,
                user_agent=user_agent,
                fbp=fbp,
                fbc=fbc,
                event_source_url=page_url,
                settings=settings,
            )
        )
        platforms.append("meta")

    if settings.tiktok_capi_enabled:
        tasks.append(
            send_tiktok_purchase(
                event_id=event_id,
                order_id=order_id,
                total_mad=total_mad,
                items=items,
                phone_e164=phone_e164,
                ip=ip,
                user_agent=user_agent,
                ttclid=ttclid,
                ttp=ttp,
                page_url=page_url,
                settings=settings,
            )
        )
        platforms.append("tiktok")

    if settings.snap_capi_enabled:
        tasks.append(
            send_snap_purchase(
                event_id=event_id,
                order_id=order_id,
                total_mad=total_mad,
                items=items,
                phone_e164=phone_e164,
                ip=ip,
                user_agent=user_agent,
                snap_click_id=snap_click_id,
                page_url=page_url,
                settings=settings,
            )
        )
        platforms.append("snap")

    if not tasks:
        return {}

    results = await asyncio.gather(*tasks, return_exceptions=True)

    outcome: dict[str, bool] = {}
    for platform, result in zip(platforms, results):
        if isinstance(result, Exception):
            logger.error("capi_dispatch_exception", platform=platform, error=str(result))
            outcome[platform] = False
        else:
            outcome[platform] = bool(result)

    logger.info("capi_dispatch_complete", outcome=outcome, event_id=event_id)
    return outcome
