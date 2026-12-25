"""Migrations and the seed script against a real PostgreSQL: the Neon `test` branch.

Runs only when TEST_DATABASE_URL is set (in api/.env or the environment), and skips
otherwise, so `npm test` works without a database. The tests drop and recreate every
table in that database, so it must never be the one DATABASE_URL points at.
"""

from datetime import date, time

import pytest
from alembic import command
from alembic.autogenerate import compare_metadata
from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import func, inspect, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import get_settings
from app.content import load_seed
from app.db import make_engine
from app.models import Base, Chat, ChatMessage, DailyStock, HourlySale, PreOrder, PreOrderLine, Product, uk_now
from scripts import sample_data
from scripts.seed import write
from tests.db_guard import same_database


class DbTestSettings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    test_database_url: str = ""


URL = DbTestSettings().test_database_url
pytestmark = pytest.mark.skipif(not URL, reason="TEST_DATABASE_URL is not set")
TABLES = {t.name for t in Base.metadata.sorted_tables}


def alembic(connection):
    cfg = Config("alembic.ini")
    cfg.attributes.update(connection=connection, skip_logging=True)
    return cfg


@pytest.fixture(scope="module")
def engine():
    if same_database(URL, get_settings().database_url):
        pytest.fail("TEST_DATABASE_URL and DATABASE_URL lead to the same database: these tests would wipe it")
    engine = make_engine(URL)
    with engine.begin() as conn:  # start from nothing, whatever an earlier run left
        Base.metadata.drop_all(conn)
        conn.execute(text("DROP TABLE IF EXISTS alembic_version"))
        command.upgrade(alembic(conn), "head")
    yield engine
    engine.dispose()


@pytest.fixture
def session(engine):
    """A session whose changes are all rolled back at the end of the test."""
    with engine.connect() as conn:
        outer = conn.begin()
        with Session(bind=conn, join_transaction_mode="create_savepoint") as s:
            yield s
        outer.rollback()


def test_migrated_database_matches_the_models(engine):
    with engine.connect() as conn:
        assert compare_metadata(MigrationContext.configure(conn, opts={"compare_type": True}), Base.metadata) == []
        assert conn.scalar(text("SELECT version_num FROM alembic_version")) == "0001"


def test_downgrade_removes_every_table_and_upgrade_restores_them(engine):
    with engine.begin() as conn:
        command.downgrade(alembic(conn), "base")
        assert not TABLES & set(inspect(conn).get_table_names())
        command.upgrade(alembic(conn), "head")
        assert TABLES <= set(inspect(conn).get_table_names())


def test_seed_writes_the_sample_data(session):
    data = sample_data.generate(load_seed(), days=28)
    counts = write(session, data)
    assert counts["products"] == len(data.products)
    assert counts["hourly_sales"] == len(data.sales)
    assert counts["daily_stock"] == len(data.stock)
    assert counts["pre_orders"] == len(data.pre_orders)
    assert counts["chats"] == 5 and counts["chat_messages"] == 10
    assert counts["forecasts"] == counts["bake_plans"] == 0

    today = sum(s.amount_pence for s in data.sales if s.date == sample_data.END)
    assert session.scalar(select(func.sum(HourlySale.amount_pence)).where(HourlySale.date == sample_data.END)) == today

    # What the bake plan will ask: Friday's pre-ordered brownies, with one SUM.
    brownies = (
        select(func.sum(PreOrderLine.quantity))
        .join(PreOrder)
        .join(Product)
        .where(PreOrder.collect_on == date(2027, 1, 22), Product.slug == "vegan-brownie")
    )
    assert session.scalar(brownies) == 12


@pytest.mark.parametrize(
    "row",
    [
        lambda pid: DailyStock(date=date(2027, 1, 1), product_id=pid, baked=10, sold=11, left_over=-1),
        lambda pid: DailyStock(date=date(2027, 1, 1), product_id=pid, baked=10, sold=8, left_over=1),
        lambda pid: DailyStock(date=date(2027, 1, 1), product_id=pid, baked=10, sold=8, left_over=2, sold_out_at=time(15)),
        lambda pid: HourlySale(date=date(2027, 1, 1), hour=24, product_id=pid, quantity=1, amount_pence=100),
        lambda pid: Product(slug="free", name="Free", category="x", price_pence=-1),
        lambda pid: PreOrder(collect_on=date(2027, 1, 1), collect_from=time(9), customer_name="A", contact="a", via="carrier pigeon"),
    ],
    ids=["sold-more-than-baked", "left-over-wrong", "sold-out-with-some-left", "hour-25", "negative-price", "unknown-via"],
)
def test_the_database_refuses_impossible_rows(session, row):
    product = Product(slug="test-loaf", name="Test loaf", category="baked-goods", price_pence=100)
    session.add(product)
    session.flush()
    session.add(row(product.id))
    with pytest.raises(IntegrityError):
        session.flush()


def test_a_message_needs_a_known_role(session):
    chat = Chat(kind="customer", started_at=uk_now(), status="answered")
    session.add(chat)
    session.flush()
    session.add(ChatMessage(chat_id=chat.id, role="robot", text="hi", created_at=uk_now()))
    with pytest.raises(IntegrityError, match="ck_chat_messages_role_known"):
        session.flush()
