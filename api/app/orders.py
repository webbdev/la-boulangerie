"""Pre-orders: validation and a small SQLite store."""

import re
import sqlite3
from contextlib import closing
from datetime import date, datetime, timedelta
from typing import Any
from zoneinfo import ZoneInfo

from pydantic import BaseModel, Field, field_validator

LONDON = ZoneInfo("Europe/London")
MAX_DAYS_AHEAD = 30


class OrderIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    phone: str = Field(min_length=6, max_length=30)
    item: str = Field(min_length=1, max_length=120)
    pickup_date: date
    notes: str | None = Field(default=None, max_length=500)

    @field_validator("name", "item", "notes")
    @classmethod
    def strip(cls, v: str | None) -> str | None:
        return v.strip() if v else v

    @field_validator("phone")
    @classmethod
    def phone_ok(cls, v: str) -> str:
        v = v.strip()
        if not re.fullmatch(r"\+?[\d\s()-]{6,30}", v):
            raise ValueError("Please enter a valid phone number")
        return v

    @field_validator("pickup_date")
    @classmethod
    def date_ok(cls, v: date) -> date:
        today = datetime.now(LONDON).date()
        if v <= today:
            raise ValueError("Pre-orders are for tomorrow or later")
        if v > today + timedelta(days=MAX_DAYS_AHEAD):
            raise ValueError(f"Pre-orders can be up to {MAX_DAYS_AHEAD} days ahead")
        return v


class OrderOut(BaseModel):
    id: int
    status: str
    pickup_date: date


SCHEMA = """CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL, phone TEXT NOT NULL, item TEXT NOT NULL,
  pickup_date TEXT NOT NULL, notes TEXT,
  status TEXT NOT NULL DEFAULT 'received',
  created_at TEXT NOT NULL
)"""


class OrderStore:
    def __init__(self, path: str):
        self.path = path
        with closing(self._conn()) as c, c:
            c.execute(SCHEMA)

    def _conn(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.path)
        conn.row_factory = sqlite3.Row
        return conn

    def create(self, o: OrderIn) -> OrderOut:
        with closing(self._conn()) as c, c:
            cur = c.execute(
                "INSERT INTO orders (name, phone, item, pickup_date, notes, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                (o.name, o.phone, o.item, o.pickup_date.isoformat(), o.notes, datetime.now(LONDON).isoformat()),
            )
            return OrderOut(id=cur.lastrowid or 0, status="received", pickup_date=o.pickup_date)

    def list(self, limit: int = 100) -> list[dict[str, Any]]:
        with closing(self._conn()) as c:
            rows = c.execute("SELECT * FROM orders ORDER BY pickup_date, id LIMIT ?", (limit,)).fetchall()
            return [dict(r) for r in rows]
