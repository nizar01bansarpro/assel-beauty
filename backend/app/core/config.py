from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    app_name: str = "asselbeauty-api"
    app_version: str = "1.0.0"
    api_base_url: str = "https://api.assel.shop"
    frontend_url: str = "https://assel.shop"
    cors_origins: list[str] = ["https://assel.shop", "https://www.assel.shop"]

    database_url: str = "postgresql+asyncpg://localhost/asselbeauty"

    order_public_id_prefix: str = "ASL"
    cod_only: bool = True
    currency: str = "MAD"
    test_phone_whitelist: str = "0777307387"
    track_test_orders: bool = False
    final_conversion_event: str = "Purchase"

    google_sheets_webhook_url: str = ""
    google_sheets_webhook_secret: str = ""
    google_sheets_timeout_seconds: int = 5

    maxmind_account_id: str = ""
    maxmind_license_key: str = ""
    maxmind_service: str = "insights"
    maxmind_timeout_seconds: int = 4
    maxmind_fail_mode: str = "hold"
    fraud_approve_risk_below: float = 10.0
    fraud_hold_risk_below: float = 60.0
    fraud_reject_anonymizer: bool = True
    fraud_require_country: str = "MA"

    meta_pixel_id: str = ""
    meta_access_token: str = ""
    meta_api_version: str = "v20.0"
    meta_capi_enabled: bool = True

    tiktok_pixel_id: str = ""
    tiktok_access_token: str = ""
    tiktok_events_api_url: str = "https://business-api.tiktok.com/open_api/v1.3/event/track/"
    tiktok_capi_enabled: bool = True

    snap_pixel_id: str = ""
    snap_access_token: str = ""
    snap_api_url: str = "https://tr.snapchat.com/v2/conversion"
    snap_capi_enabled: bool = True

    tracking_dry_run: bool = False
    log_level: str = "INFO"
    rate_limit_order_per_ip_hour: int = 3
    rate_limit_order_per_phone_day: int = 2

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()
