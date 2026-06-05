from fastapi import APIRouter
from sqlalchemy import text

from app.core.config import Settings, get_settings
from app.db.database import get_db

router = APIRouter(tags=["health"])


@router.get("/health", summary="Liveness probe")
async def liveness() -> dict:
    return {"ok": True}


@router.get("/api/v1/health", summary="Readiness probe with DB check")
async def readiness(settings: Settings = None) -> dict:
    if settings is None:
        settings = get_settings()

    db_status = "ok"
    try:
        from app.db.database import get_engine
        engine = get_engine()
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
    except Exception:
        db_status = "error"

    return {
        "ok": db_status == "ok",
        "version": settings.app_version,
        "db": db_status,
    }
