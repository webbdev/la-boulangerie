import pytest
from fastapi.testclient import TestClient

from app.chat import offline_reply, system_prompt
from app.config import get_settings
from app.content import load_seed


@pytest.fixture
def client(monkeypatch):
    # Offline mode: no LLM key, no Sanity.
    monkeypatch.setenv("ANTHROPIC_API_KEY", "")
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setenv("SANITY_PROJECT_ID", "")
    monkeypatch.setenv("CHAT_RATE_LIMIT_PER_MINUTE", "3")
    get_settings.cache_clear()
    from app.main import app

    with TestClient(app) as c:
        yield c
    get_settings.cache_clear()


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


def _sse(*events) -> str:
    import json

    return "".join(f"data: {json.dumps(e)}\r\n\r\n" for e in events)


def _gemini_sequence(monkeypatch, responses):
    """Serve the given Gemini responses in turn and count the calls; no real waiting between retries."""
    import httpx

    import app.chat as chat

    calls = []

    async def no_sleep(_):
        return None

    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(request)
        status, text = responses[min(len(calls), len(responses)) - 1]
        return httpx.Response(status, text=text, headers={"content-type": "text/event-stream"})

    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    get_settings.cache_clear()
    monkeypatch.setattr(chat.asyncio, "sleep", no_sleep)
    _fake_gemini(monkeypatch, handler)
    return calls


DONE = _sse(
    {
        "candidates": [{"content": {"parts": [{"text": "We open at 07:00."}]}, "finishReason": "STOP"}],
        "usageMetadata": {"promptTokenCount": 900, "candidatesTokenCount": 12, "thoughtsTokenCount": 3, "totalTokenCount": 915},
    }
)
CUT = _sse({"candidates": [{"content": {"parts": [{"text": "We do"}]}}]})  # no finishReason: stream broke


def test_gemini_retries_when_overloaded(client, monkeypatch, caplog):
    calls = _gemini_sequence(monkeypatch, [(503, '{"error": {"message": "overloaded"}}'), (200, DONE)])
    with caplog.at_level("INFO", logger="app.chat"):
        res = client.post("/chat", json={"messages": [{"role": "user", "content": "When do you open?"}]})
    assert res.text == "We open at 07:00."
    assert len(calls) == 2
    [line] = [r.getMessage() for r in caplog.records if r.getMessage().startswith("chat ")]
    assert "provider=gemini outcome=ok" in line and "attempts=2" in line and " ms=" in line
    assert "prompt_tokens=900 output_tokens=12 thinking_tokens=3 total_tokens=915" in line
    assert "When do you open" not in line  # never log what the customer wrote


def test_gemini_cut_off_stream_is_retried_not_sent(client, monkeypatch):
    error_midway = _sse({"candidates": [{"content": {"parts": [{"text": "Hello"}]}}]}, {"error": {"code": 503}})
    calls = _gemini_sequence(monkeypatch, [(200, CUT), (200, error_midway), (200, DONE)])
    res = client.post("/chat", json={"messages": [{"role": "user", "content": "When do you open?"}]})
    assert res.text == "We open at 07:00."
    assert len(calls) == 3


def test_gemini_gives_up_after_three_attempts(client, monkeypatch):
    calls = _gemini_sequence(monkeypatch, [(200, CUT)])
    res = client.post("/chat", json={"messages": [{"role": "user", "content": "What's vegan today?"}]})
    assert "Classic sourdough loaf" in res.text  # offline reply, not "We do"
    assert len(calls) == 3


def test_gemini_bad_key_is_not_retried(client, monkeypatch):
    calls = _gemini_sequence(monkeypatch, [(400, '{"error": {"message": "API key not valid"}}')])
    res = client.post("/chat", json={"messages": [{"role": "user", "content": "What's vegan today?"}]})
    assert "Classic sourdough loaf" in res.text
    assert len(calls) == 1


ASSISTANT_LAST = {"messages": [{"role": "user", "content": "hi"}, {"role": "assistant", "content": "hello"}]}


def _codes(client, n, headers=lambda i: {}):
    # The last message is from the assistant, so each request counts towards the limit
    # and is then rejected with 422 without calling an LLM.
    return [client.post("/chat", json=ASSISTANT_LAST, headers=headers(i)).status_code for i in range(n)]


def test_rate_limit_ignores_x_forwarded_for(client):
    codes = _codes(client, 4, lambda i: {"X-Forwarded-For": f"203.0.113.{i}"})
    assert codes == [422, 422, 422, 429]


def test_rate_limit_uses_trusted_client_ip_header(client, monkeypatch):
    monkeypatch.setenv("CLIENT_IP_HEADER", "cf-connecting-ip")
    get_settings.cache_clear()
    visitor_a = _codes(client, 4, lambda i: {"CF-Connecting-IP": "198.51.100.7"})
    visitor_b = _codes(client, 1, lambda i: {"CF-Connecting-IP": "198.51.100.8"})
    assert visitor_a == [422, 422, 422, 429]
    assert visitor_b == [422]  # a different visitor has their own limit
