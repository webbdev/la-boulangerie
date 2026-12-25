"""Fill the database with 12 months of sample data (see scripts/sample_data.py).

Run from api/, after `.venv/bin/alembic upgrade head`:
    .venv/bin/python -m scripts.seed --reset

--reset empties every dashboard table first; without it the script refuses to touch a
database that already has products. Product names and prices come from Sanity when
SANITY_PROJECT_ID is set, otherwise from app/seed.json.
"""

import argparse
import asyncio
import sys
import time as clock
from datetime import date, time, timedelta

from sqlalchemy import Engine, func, insert, inspect, select, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session

from app.config import get_settings
from app.content import get_content
from app.db import NoDatabase, get_engine
from app.models import Base, Chat, ChatMessage, DailyStock, HourlySale, PreOrder, PreOrderLine, Product

from . import sample_data
from .sample_data import SampleData


def write(session: Session, data: SampleData) -> dict[str, int]:
    """Insert everything in `data`, in one transaction, and return the row counts."""
    session.execute(
        insert(Product),
        [{"slug": p.slug, "name": p.name, "category": p.category, "price_pence": p.price_pence, "on_shelf": p.on_shelf, "active": True} for p in data.products],
    )
    ids = {slug: pid for slug, pid in session.execute(select(Product.slug, Product.id))}

    session.execute(
        insert(HourlySale),
        [{"date": s.date, "hour": s.hour, "product_id": ids[s.slug], "quantity": s.quantity, "amount_pence": s.amount_pence} for s in data.sales],
    )
    session.execute(
        insert(DailyStock),
        [{"date": s.date, "product_id": ids[s.slug], "baked": s.baked, "sold": s.sold, "left_over": s.left_over, "sold_out_at": s.sold_out_at} for s in data.stock],
    )

    for o in data.pre_orders:
        session.add(
            PreOrder(
                collect_on=o.collect_on,
                collect_from=o.collect_from,
                customer_name=o.customer_name,
                contact=o.contact,
                via=o.via,
                confirmed=o.confirmed,
                created_at=o.created_at,
                lines=[PreOrderLine(product_id=ids[slug], quantity=qty) for slug, qty in o.lines],
            )
        )

    for c in data.chats:
        session.add(
            Chat(
                kind="customer",
                started_at=c.started_at,
                status=c.status,
                topic=c.topic,
                note=c.note,
                draft=c.draft,
                is_sample=True,
                messages=[ChatMessage(role=role, text=body, created_at=c.started_at + timedelta(seconds=20 * i)) for i, (role, body) in enumerate(c.messages)],
            )
        )
    session.flush()
    return {table.name: session.scalar(select(func.count()).select_from(table)) or 0 for table in Base.metadata.sorted_tables}


def empty_tables(session: Session) -> None:
    names = ", ".join(t.name for t in Base.metadata.sorted_tables)
    session.execute(text(f"TRUNCATE {names} RESTART IDENTITY CASCADE"))


def check_migrated(engine: Engine) -> None:
    missing = {t.name for t in Base.metadata.sorted_tables} - set(inspect(engine).get_table_names())
    if missing:
        sys.exit(f"Tables missing ({', '.join(sorted(missing))}): run `.venv/bin/alembic upgrade head` first.")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--reset", action="store_true", help="empty the dashboard tables first")
    parser.add_argument("--end", type=date.fromisoformat, default=sample_data.END, help="last day (the dashboard's today)")
    parser.add_argument("--now", type=time.fromisoformat, default=sample_data.NOW, help="when the last day's sales stop")
    parser.add_argument("--days", type=int, default=sample_data.DAYS)
    parser.add_argument("--seed", type=int, default=sample_data.SEED, help="random seed: same seed, same data")
    args = parser.parse_args()

    settings = get_settings()
    try:
        engine = get_engine()
    except NoDatabase:
        sys.exit("DATABASE_URL is not set: add it to api/.env (see .env.example).")
    url = make_url(settings.database_url)
    print(f"Database: {url.host}/{url.database}")  # never the password
    check_migrated(engine)

    content = asyncio.run(get_content(settings))
    print(f"Menu from {'Sanity' if settings.sanity_project_id else 'app/seed.json'}")
    started = clock.monotonic()
    data = sample_data.generate(content, end=args.end, now=args.now, days=args.days, seed=args.seed)

    with Session(engine) as session, session.begin():
        if session.scalar(select(func.count()).select_from(Product)):
            if not args.reset:
                sys.exit("The database already has products. Run again with --reset to replace everything.")
            empty_tables(session)
        counts = write(session, data)

    first, last = data.sales[0].date, data.sales[-1].date
    print(f"Seeded {first} to {last} (ends {args.now:%H:%M}) in {clock.monotonic() - started:.1f}s:")
    for name, n in counts.items():
        print(f"  {name:<16} {n:>7,}")
    sold_out = sum(1 for s in data.stock if s.sold_out_at)
    print(f"  {sold_out:,} of {len(data.stock):,} shelf days sold out.")


if __name__ == "__main__":
    main()
