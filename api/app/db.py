"""Database connection for the staff dashboard (PostgreSQL on Neon).

Nothing connects at import or at app startup: the engine is made the first time something
asks for a session, so /chat and /health keep working with no DATABASE_URL at all.
"""

from collections.abc import Iterator
from functools import lru_cache

from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session, sessionmaker

from .config import get_settings


class NoDatabase(RuntimeError):
    """DATABASE_URL is not set."""


def sqlalchemy_url(url: str) -> str:
    """Neon gives postgresql://... URLs; tell SQLAlchemy to use the psycopg 3 driver."""
    for prefix in ("postgresql://", "postgres://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url[len(prefix) :]
    return url


def make_engine(url: str) -> Engine:
    # pool_pre_ping: Neon suspends idle databases and drops their connections; check each
    # pooled connection before use instead of failing the first request after a pause.
    return create_engine(sqlalchemy_url(url), pool_pre_ping=True, pool_size=5, max_overflow=5)


@lru_cache
def get_engine() -> Engine:
    url = get_settings().database_url
    if not url:
        raise NoDatabase("DATABASE_URL is not set")
    return make_engine(url)


@lru_cache
def _session_factory() -> sessionmaker[Session]:
    return sessionmaker(get_engine(), expire_on_commit=False)


def get_session() -> Iterator[Session]:
    """FastAPI dependency (from Prompt 4): one session per request, closed afterwards."""
    with _session_factory()() as session:
        yield session
