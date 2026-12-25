"""Pin behaviour the database work must not change: CORS, config parsing, and that the
chat runs without a database. Added before any shared code was touched."""

import pytest
from fastapi.middleware.cors import CORSMiddleware
from fastapi.testclient import TestClient

from app.config import Settings, get_settings


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("ANTHROPIC_API_KEY", "")
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setenv("SANITY_PROJECT_ID", "")
    get_settings.cache_clear()
    from app.main import app

    with TestClient(app) as c:
        yield c
    get_settings.cache_clear()


def allowed_origin() -> str:
    from app.main import app

    cors = next(m for m in app.user_middleware if m.cls is CORSMiddleware)
    return cors.kwargs["allow_origins"][0]


def preflight(client, origin: str):
    return client.options(
        "/chat",
        headers={"Origin": origin, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type"},
    )


def test_cors_allows_the_website(client):
    origin = allowed_origin()
    res = preflight(client, origin)
    assert res.status_code == 200
    assert res.headers["access-control-allow-origin"] == origin
    assert "POST" in res.headers["access-control-allow-methods"]


def test_cors_refuses_other_sites(client):
    res = preflight(client, "https://evil.example")
    assert res.status_code == 400
    assert "access-control-allow-origin" not in res.headers


def test_cors_refuses_other_methods(client):
    res = client.options("/chat", headers={"Origin": allowed_origin(), "Access-Control-Request-Method": "DELETE"})
    assert res.status_code == 400


def test_config_defaults(monkeypatch):
    for name in ("GEMINI_API_KEY", "ANTHROPIC_API_KEY", "SANITY_PROJECT_ID", "CORS_ORIGINS", "CLIENT_IP_HEADER"):
        monkeypatch.delenv(name, raising=False)
    s = Settings(_env_file=None)
    assert s.llm_provider is None
    assert s.cors_origins == ["http://localhost:3000"]
    assert s.chat_rate_limit_per_minute == 10
    assert s.client_ip_header == ""
    assert s.sanity_dataset == "production"


def test_config_reads_cors_origins_as_json(monkeypatch):
    monkeypatch.setenv("CORS_ORIGINS", '["https://a.example", "https://b.example"]')
    assert Settings(_env_file=None).cors_origins == ["https://a.example", "https://b.example"]


def test_config_prefers_gemini_when_both_keys_are_set(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "g")
    monkeypatch.setenv("ANTHROPIC_API_KEY", "a")
    assert Settings(_env_file=None).llm_provider == "gemini"


@pytest.mark.parametrize("url", ["", "postgresql://nobody:x@127.0.0.1:1/none"])
def test_chat_and_health_need_no_database(client, monkeypatch, url):
    # Empty, or pointing at a database that isn't there: the public endpoints must not care.
    monkeypatch.setenv("DATABASE_URL", url)
    get_settings.cache_clear()
    assert client.get("/health").json()["ok"] is True
    res = client.post("/chat", json={"messages": [{"role": "user", "content": "When do you open?"}]})
    assert res.status_code == 200
    assert res.text
