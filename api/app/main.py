"""La Boulangerie API: chat assistant (streaming) and pre-orders."""

import logging
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from .chat import ChatRequest, stream_reply
from .config import Settings, get_settings
from .content import get_content, menu_item_names
from .orders import OrderIn, OrderOut, OrderStore
from .ratelimit import RateLimiter

logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(app: FastAPI):
    s = get_settings()
    app.state.orders = OrderStore(s.database_path)
    app.state.chat_limiter = RateLimiter(s.chat_rate_limit_per_minute)
    yield


app = FastAPI(title="La Boulangerie API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)

SettingsDep = Annotated[Settings, Depends(get_settings)]


@app.get("/health")
async def health(settings: SettingsDep) -> dict:
    return {
        "ok": True,
        "llm": bool(settings.anthropic_api_key),
        "cms": "sanity" if settings.sanity_project_id else "seed",
    }


@app.post("/chat")
async def chat(req: ChatRequest, request: Request, settings: SettingsDep) -> StreamingResponse:
    """Streams Margot's reply as plain text chunks."""
    client = request.client.host if request.client else "unknown"
    if not request.app.state.chat_limiter.allow(client):
        raise HTTPException(status_code=429, detail="Too many messages, please wait a moment")
    if req.messages[-1].role != "user":
        raise HTTPException(status_code=422, detail="The last message must be from the user")
    content = await get_content(settings)
    return StreamingResponse(
        stream_reply(req, content, settings),
        media_type="text/plain; charset=utf-8",
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )


@app.post("/orders", response_model=OrderOut, status_code=201)
async def create_order(order: OrderIn, request: Request, settings: SettingsDep) -> OrderOut:
    # The form sends "Name · £price"; check the name is on the current menu.
    name = order.item.split(" · ")[0].strip().lower()
    if name not in menu_item_names(await get_content(settings)):
        raise HTTPException(status_code=422, detail="That item isn't on the menu")
    return request.app.state.orders.create(order)


@app.get("/orders")
async def list_orders(
    request: Request,
    settings: SettingsDep,
    authorization: Annotated[str | None, Header()] = None,
) -> list[dict]:
    """Staff view of upcoming pre-orders. Send `Authorization: Bearer <ADMIN_TOKEN>`."""
    if not settings.admin_token or authorization != f"Bearer {settings.admin_token}":
        raise HTTPException(status_code=401, detail="Unauthorised")
    return request.app.state.orders.list()
