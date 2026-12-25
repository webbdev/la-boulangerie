"""Stops the database tests from running against the real database. They drop every table,
so TEST_DATABASE_URL and DATABASE_URL must lead to different databases, however each is written."""

from sqlalchemy.engine import make_url

LOOPBACK = {"localhost", "127.0.0.1", "::1"}


def database_identity(url: str) -> tuple[str, int, str]:
    """(host, port, database name), with different spellings of the same place made equal.

    Neon gives each branch two hosts, ep-name-123.region... and ep-name-123-pooler.region...,
    and both reach the same data. User, password and options don't change which database it is.
    """
    u = make_url(url)
    host = (u.host or "localhost").lower().rstrip(".")
    endpoint, dot, domain = host.partition(".")
    host = endpoint.removesuffix("-pooler") + dot + domain
    if host in LOOPBACK:
        host = "localhost"
    return host, u.port or 5432, u.database or u.username or ""


def same_database(a: str, b: str) -> bool:
    return bool(a and b) and database_identity(a) == database_identity(b)
