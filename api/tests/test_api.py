from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient

from app.chat import offline_reply, system_prompt
from app.config import get_settings
from app.content import load_seed


@pytest.fixture
def client(tmp_path, monkeypatch):
    # Offline mode: no LLM key, no Sanity, throwaway database.
    monkeypatch.setenv("ANTHROPIC_API_KEY", "")
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setenv("SANITY_PROJECT_ID", "")
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path / "test.db"))
    monkeypatch.setenv("ADMIN_TOKEN", "secret")
    monkeypatch.setenv("CHAT_RATE_LIMIT_PER_MINUTE", "3")
    get_settings.cache_clear()
    from app.main import app

    with TestClient(app) as c:
        yield c
    get_settings.cache_clear()


def future_day() -> str:
    return (date.today() + timedelta(days=2)).isoformat()


def test_health(client):
    assert client.get("/health").json() == {"ok": True, "llm": False, "cms": "seed"}


def test_chat_streams_offline_answer(client):
    res = client.post("/chat", json={"messages": [{"role": "user", "content": "What's vegan today?"}]})
    assert res.status_code == 200
    assert "Classic sourdough loaf" in res.text


def test_chat_rejects_bad_payloads(client):
    assert client.post("/chat", json={"messages": []}).status_code == 422
    last_assistant = {"messages": [{"role": "user", "content": "hi"}, {"role": "assistant", "content": "hello"}]}
    assert client.post("/chat", json=last_assistant).status_code == 422


def test_chat_rate_limit(client):
    body = {"messages": [{"role": "user", "content": "hours?"}]}
    codes = [client.post("/chat", json=body).status_code for _ in range(4)]
    assert codes == [200, 200, 200, 429]


def test_create_and_list_orders(client):
    order = {"name": "Ada", "phone": "020 7946 0000", "item": "Butter croissant · £3.20", "pickup_date": future_day()}
    res = client.post("/orders", json=order)
    assert res.status_code == 201, res.text
    assert res.json()["status"] == "received"

    assert client.get("/orders").status_code == 401
    listed = client.get("/orders", headers={"Authorization": "Bearer secret"}).json()
    assert listed[0]["name"] == "Ada"


@pytest.mark.parametrize(
    "patch",
    [
        {"pickup_date": date.today().isoformat()},  # same day
        {"pickup_date": (date.today() + timedelta(days=90)).isoformat()},  # too far ahead
        {"phone": "call me"},
        {"item": "Unicorn cake · £99.00"},  # not on the menu
    ],
)
def test_order_validation(client, patch):
    order = {"name": "Ada", "phone": "020 7946 0000", "item": "Butter croissant · £3.20", "pickup_date": future_day(), **patch}
    assert client.post("/orders", json=order).status_code == 422


def test_prompt_contains_menu_and_rules():
    p = system_prompt(load_seed())
    assert "Pain au chocolat £3.50" in p
    assert "check with staff" in p


def test_offline_hours():
    assert "Monday to Friday 07:00–19:00" in offline_reply("when do you open?", load_seed())


def _fake_gemini(monkeypatch, handler):
    """Route the Gemini HTTP call to a local handler instead of the network."""
    import httpx

    import app.chat as chat

    real = httpx.AsyncClient
    monkeypatch.setattr(chat.httpx, "AsyncClient", lambda **kw: real(transport=httpx.MockTransport(handler), **kw))


def test_chat_streams_gemini_reply(client, monkeypatch):
    import json

    import httpx

    seen = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["key"] = request.headers.get("x-goog-api-key")
        seen["url"] = str(request.url)
        seen["body"] = json.loads(request.content)
        events = [
            {"candidates": [{"content": {"parts": [{"text": "thinking…", "thought": True}]}}]},
            {"candidates": [{"content": {"parts": [{"text": "Bonjour! "}]}}]},
            {"candidates": [{"content": {"parts": [{"text": "We open at 07:00."}]}, "finishReason": "STOP"}]},
        ]
        sse = "".join(f"data: {json.dumps(e)}\r\n\r\n" for e in events)
        return httpx.Response(200, text=sse, headers={"content-type": "text/event-stream"})

    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    get_settings.cache_clear()
    _fake_gemini(monkeypatch, handler)
    assert client.get("/health").json()["llm"] == "gemini"
    body = {"messages": [{"role": "assistant", "content": "Hi!"}, {"role": "user", "content": "When do you open?"}]}
    res = client.post("/chat", json=body)
    assert res.status_code == 200
    assert res.text == "Bonjour! We open at 07:00."
    assert seen["key"] == "test-key"
    assert "gemini-3.5-flash-lite:streamGenerateContent" in seen["url"] and "alt=sse" in seen["url"]
    # Leading assistant turn dropped; roles mapped to Gemini's user/model.
    assert [c["role"] for c in seen["body"]["contents"]] == ["user"]
    assert "Margot" in seen["body"]["systemInstruction"]["parts"][0]["text"]


def test_chat_falls_back_when_gemini_fails(client, monkeypatch):
    import httpx

    monkeypatch.setenv("GEMINI_API_KEY", "bad-key")
    get_settings.cache_clear()
    _fake_gemini(monkeypatch, lambda request: httpx.Response(400, json={"error": {"message": "API key not valid"}}))
    res = client.post("/chat", json={"messages": [{"role": "user", "content": "What's vegan today?"}]})
    assert res.status_code == 200
    assert "Classic sourdough loaf" in res.text


def test_chat_falls_back_when_gemini_sends_no_text(client, monkeypatch):
    import json

    import httpx

    def handler(request: httpx.Request) -> httpx.Response:
        # Only thinking, then the token limit: no visible text at all.
        events = [
            {"candidates": [{"content": {"parts": [{"text": "hmm", "thought": True}]}}]},
            {"candidates": [{"content": {"parts": []}, "finishReason": "MAX_TOKENS"}]},
        ]
        sse = "".join(f"data: {json.dumps(e)}\r\n\r\n" for e in events)
        return httpx.Response(200, text=sse, headers={"content-type": "text/event-stream"})

    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    get_settings.cache_clear()
    _fake_gemini(monkeypatch, handler)
    res = client.post("/chat", json={"messages": [{"role": "user", "content": "What's vegan today?"}]})
    assert res.status_code == 200
    assert "Classic sourdough loaf" in res.text
