"""La Boulangerie API: the Margot chat assistant (streaming)."""

import logging
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from .chat import ChatRequest, stream_reply
from .config import Settings, get_settings
from .content import get_content
from .ratelimit import RateLimiter

logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(app: FastAPI):
    s = get_settings()
    app.state.chat_limiter = RateLimiter(s.chat_rate_limit_per_minute)
    yield


app = FastAPI(title="La Boulangerie API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

SettingsDep = Annotated[Settings, Depends(get_settings)]


@app.get("/health")
async def health(settings: SettingsDep) -> dict:
    return {
        "ok": True,
        "llm": settings.llm_provider or False,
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

