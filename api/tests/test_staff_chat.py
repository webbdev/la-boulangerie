import pytest
from fastapi.testclient import TestClient

from app.config import get_settings
from app.content import load_seed
from app.staff_chat import DATA, STAFF_FALLBACK, staff_prompt


@pytest.fixture
def client(monkeypatch):
    for name in ("ANTHROPIC_API_KEY", "GEMINI_API_KEY", "SANITY_PROJECT_ID"):
        monkeypatch.setenv(name, "")
    get_settings.cache_clear()
    from app.main import app

    with TestClient(app) as c:
        yield c
    get_settings.cache_clear()


def test_prompt_has_the_numbers_on_the_screen():
    prompt = staff_prompt(load_seed())
    assert DATA["taken_so_far_gbp"] == 1404 and DATA["expected_by_close_gbp"] == 2076
    assert '"taken_so_far_gbp": 1404' in prompt and "Tom W." in prompt and "£3.20" in prompt


def test_without_a_key_staff_get_the_fallback(client):
    res = client.post("/dashboard/assistant", json={"messages": [{"role": "user", "content": "How many baguettes are left?"}]})
    assert res.status_code == 200 and res.text == STAFF_FALLBACK
