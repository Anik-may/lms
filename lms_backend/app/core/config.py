from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: str = "development"

    database_url: str = "postgresql+asyncpg://lms:lms@localhost:5433/lms"

    redis_url: str = "redis://localhost:6380/0"

    jwt_secret_key: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 30
    password_reset_token_expire_minutes: int = 30

    cors_origins: list[str] = ["http://localhost:3000"]
    cors_origin_regex: str = r"^http://(localhost|127\.0\.0\.1):\d+$"
    frontend_base_url: str = "http://localhost:3000"

    # Outgoing email. With no smtp_host, emails are only written to the log.
    # docker-compose points this at Mailpit (http://localhost:8025) so you can read them locally.
    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_username: str | None = None
    smtp_password: str | None = None
    smtp_security: Literal["none", "starttls", "ssl"] = "starttls"
    email_from: str = "Learn <no-reply@learn.local>"
    # Gmail API over HTTPS, used instead of SMTP when all three are set. For hosts that block
    # the SMTP ports (Render's free tier does). email_from must then be that Gmail address.
    gmail_client_id: str | None = None
    gmail_client_secret: str | None = None
    gmail_refresh_token: str | None = None

    invitation_expire_days: int = 7

    # When both are set, every startup makes sure this account exists, is a super admin,
    # and logs in with admin_password (resetting it if it was changed).
    admin_email: str | None = None
    admin_password: str | None = Field(default=None, min_length=1, max_length=128)

    # Uploaded lesson files go to an S3-compatible bucket ("s3", the docker-compose
    # storage service by default) or to media_root on local disk ("local"). Either
    # way they are served through signed URLs.
    storage_provider: Literal["s3", "local"] = "s3"
    # Browsers follow presigned links to this address, so it must be reachable by them.
    s3_endpoint_url: str = "http://localhost:9000"
    # Set when the API reaches storage at a different address than browsers do (e.g. the
    # "storage" hostname inside docker-compose); presigned links then use this one instead.
    s3_public_endpoint_url: str | None = None
    s3_access_key: str = "lmsaccess"
    s3_secret_key: str = "lmssecret123"
    s3_bucket: str = "lms-media"
    s3_region: str = "us-east-1"
    media_root: str = "media"
    media_max_upload_mb: int = 1024
    media_url_expire_minutes: int = 360

    # "mock" payments mark an order paid without charging anyone, so they must stay off
    # anywhere real money is involved.
    allow_mock_payments: bool = False

    # Stripe. With a secret key set, paid orders go through Stripe Checkout and the simulated
    # card form is switched off. The webhook secret (whsec_...) lets Stripe tell us about
    # payments when the shopper never makes it back to the site.
    stripe_secret_key: str | None = None
    stripe_webhook_secret: str | None = None
    # How often (seconds) to ask Stripe about unfinished payments, so a shopper who paid and
    # closed the tab is still enrolled when no webhook arrives. 0 turns it off.
    stripe_reconcile_seconds: int = 60


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
