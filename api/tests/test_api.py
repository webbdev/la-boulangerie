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
