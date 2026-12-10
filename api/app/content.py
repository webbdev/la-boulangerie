"""Business content (settings + menu) for the chat assistant: from Sanity, cached, with a local fallback."""

import json
import logging
import time
from pathlib import Path
from typing import Any

import httpx

from .config import Settings

log = logging.getLogger(__name__)

SEED_PATH = Path(__file__).with_name("seed.json")
API_VERSION = "v2025-10-01"
QUERY = """{
  "settings": *[_type == "siteSettings"][0],
  "menu": *[_type == "menuCategory"] | order(order asc) { title, "slug": slug.current, order, items }
}"""

_cache: dict[str, Any] = {"at": 0.0, "data": None}


def load_seed() -> dict[str, Any]:
    return json.loads(SEED_PATH.read_text(encoding="utf-8"))


async def get_content(settings: Settings) -> dict[str, Any]:
    """Return {"settings": {...}, "menu": [...]}. Never raises: falls back to seed data."""
    seed = load_seed()
    if not settings.sanity_project_id:
        return seed
    if _cache["data"] and time.monotonic() - _cache["at"] < settings.content_cache_seconds:
        return _cache["data"]
    url = f"https://{settings.sanity_project_id}.apicdn.sanity.io/{API_VERSION}/data/query/{settings.sanity_dataset}"
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            res = await client.get(url, params={"query": QUERY})
            res.raise_for_status()
            result = res.json().get("result") or {}
        data = {
            "settings": {**seed["settings"], **{k: v for k, v in (result.get("settings") or {}).items() if v not in (None, "")}},
            "menu": result.get("menu") or seed["menu"],
        }
        _cache.update(at=time.monotonic(), data=data)
        return data
    except (httpx.HTTPError, ValueError) as err:
        log.warning("Sanity fetch failed, using seed content: %s", err)
        return _cache["data"] or seed


def price_text(item: dict[str, Any]) -> str:
    if item.get("price") is not None:
        return f"£{item['price']:.2f}"
    sizes = item.get("sizes") or []
    return ", ".join(f"{s['label']} £{s['price']:.2f}" for s in sizes)


def menu_item_names(content: dict[str, Any]) -> set[str]:
    return {i["name"].strip().lower() for c in content["menu"] for i in c.get("items", [])}


def as_prompt_context(content: dict[str, Any]) -> str:
    """Plain-text facts the assistant is allowed to use."""
    s = content["settings"]
    lines = [
        f"Business: {s['name']} ({s.get('tagline', '')})",
        f"Address: {s.get('address', '')}. Phone: {s.get('phone', '')}. Email: {s.get('email', '')}.",
        f"Hours: Monday-Friday {s['weekdayHours']['open']}-{s['weekdayHours']['close']}; "
        f"Saturday-Sunday {s['weekendHours']['open']}-{s['weekendHours']['close']}.",
        f"Policies: {s.get('policies', '')}",
        "",
        "MENU",
    ]
    for c in content["menu"]:
        lines.append(f"{c['title']}:")
        for i in c.get("items", []):
            tags = ", ".join(i.get("tags") or [])
            desc = f": {i['description']}" if i.get("description") else ""
            lines.append(f"- {i['name']} {price_text(i)}{f' ({tags})' if tags else ''}{desc}")
    return "\n".join(lines)
