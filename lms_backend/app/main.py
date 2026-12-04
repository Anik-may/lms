import asyncio
import contextlib
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.database import AsyncSessionLocal
from app.core.seed import ensure_base_data, ensure_first_admin
from app.services.commerce_service import reconcile_stripe_payments


async def _reconcile_forever(every: int) -> None:
    while True:
        await asyncio.sleep(every)
        try:
            await reconcile_stripe_payments()
        except Exception:
            logging.getLogger("app.commerce").exception("Stripe reconcile failed")


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with AsyncSessionLocal() as db:
        await ensure_base_data(db)
        await ensure_first_admin(db)
    task = None
    if settings.stripe_reconcile_seconds > 0:
        task = asyncio.create_task(_reconcile_forever(settings.stripe_reconcile_seconds))
    yield
    if task:
        task.cancel()
        with contextlib.suppress(asyncio.CancelledError):
            await task


app = FastAPI(title="LMS API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=settings.cors_origin_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/health")
async def health():
    return {"status": "ok", "environment": settings.environment}
