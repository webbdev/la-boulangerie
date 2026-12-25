"""Database tables for the staff dashboard, as SQLAlchemy 2.0 classes.

Conventions:
- Money is whole pence (int), never float: 0.1 + 0.2 != 0.3 in floating point.
- Dates and times are UK local time without a time zone; the bakery has one location.
- Fixed sets of values (who sent a message, how an order came in) are short strings
  guarded by CHECK constraints, so the database refuses anything else.
"""

from datetime import date, datetime, time
from zoneinfo import ZoneInfo

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    MetaData,
    SmallInteger,
    String,
    Text,
    Time,
    UniqueConstraint,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

# Predictable constraint names, so later migrations can find and change them.
NAMING = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING)


UK = ZoneInfo("Europe/London")


def uk_now() -> datetime:
    """Now on the bakery's clock. Set by Python, not the database, whose clock is UTC on Neon."""
    return datetime.now(UK).replace(tzinfo=None)


def one_of(column: str, values: tuple[str, ...]) -> str:
    return f"{column} IN ({', '.join(repr(v) for v in values)})"


PRE_ORDER_VIA = ("phone", "email", "in_person")
FORECAST_MODELS = ("baseline", "gbm")
CHAT_KINDS = ("customer", "staff")
CHAT_STATUSES = ("waiting", "answered")
MESSAGE_ROLES = ("customer", "margot", "staff")


class Product(Base):
    """Everything on the menu in Sanity. `on_shelf` marks the bakes counted on the shelf
    and planned each morning; drinks and brunch are made to order."""

    __tablename__ = "products"

    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    category: Mapped[str] = mapped_column(String(80))
    price_pence: Mapped[int] = mapped_column(Integer)
    on_shelf: Mapped[bool] = mapped_column(Boolean, default=False)
    active: Mapped[bool] = mapped_column(Boolean, default=True)

    __table_args__ = (CheckConstraint("price_pence >= 0", name="price_not_negative"),)


class HourlySale(Base):
    """What the till took for one product in one opening hour (hour 7 = 07:00 to 08:00)."""

    __tablename__ = "hourly_sales"

    date: Mapped[date] = mapped_column(Date, primary_key=True)
    hour: Mapped[int] = mapped_column(SmallInteger, primary_key=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"), primary_key=True, index=True)
    quantity: Mapped[int] = mapped_column(Integer)
    amount_pence: Mapped[int] = mapped_column(Integer)

    __table_args__ = (
        CheckConstraint("hour BETWEEN 0 AND 23", name="hour_in_day"),
        CheckConstraint("quantity > 0", name="quantity_positive"),
        CheckConstraint("amount_pence >= 0", name="amount_not_negative"),
    )


class DailyStock(Base):
    """How many of a shelf product were baked, sold and left over on one day. When it sold
    out, `sold_out_at` is the time the last one went: demand that day was higher than
    `sold`, by an amount nobody knows."""

    __tablename__ = "daily_stock"

    date: Mapped[date] = mapped_column(Date, primary_key=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"), primary_key=True, index=True)
    baked: Mapped[int] = mapped_column(Integer)
    sold: Mapped[int] = mapped_column(Integer)
    left_over: Mapped[int] = mapped_column(Integer)
    sold_out_at: Mapped[time | None] = mapped_column(Time)

    __table_args__ = (
        CheckConstraint("sold >= 0 AND sold <= baked", name="sold_within_baked"),
        CheckConstraint("left_over = baked - sold", name="left_over_adds_up"),
        CheckConstraint("sold_out_at IS NULL OR left_over = 0", name="sold_out_means_none_left"),
    )


class PreOrder(Base):
    __tablename__ = "pre_orders"

    id: Mapped[int] = mapped_column(primary_key=True)
    collect_on: Mapped[date] = mapped_column(Date, index=True)
    collect_from: Mapped[time] = mapped_column(Time)
    customer_name: Mapped[str] = mapped_column(String(120))
    contact: Mapped[str] = mapped_column(String(200))
    via: Mapped[str] = mapped_column(String(20))
    confirmed: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=uk_now)

    lines: Mapped[list["PreOrderLine"]] = relationship(back_populates="pre_order", cascade="all, delete-orphan")

    __table_args__ = (CheckConstraint(one_of("via", PRE_ORDER_VIA), name="via_known"),)


class PreOrderLine(Base):
    """One product on a pre-order. A table rather than JSON on pre_orders, so the bake plan
    can add up pre-orders per product with a plain SUM."""

    __tablename__ = "pre_order_lines"

    pre_order_id: Mapped[int] = mapped_column(ForeignKey("pre_orders.id", ondelete="CASCADE"), primary_key=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"), primary_key=True, index=True)
    quantity: Mapped[int] = mapped_column(Integer)

    pre_order: Mapped[PreOrder] = relationship(back_populates="lines")

    __table_args__ = (CheckConstraint("quantity > 0", name="quantity_positive"),)


class Forecast(Base):
    """A model's prediction of one product's counter sales on one day, with a likely range.
    Filled from Prompt 5."""

    __tablename__ = "forecasts"

    id: Mapped[int] = mapped_column(primary_key=True)
    date: Mapped[date] = mapped_column(Date)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"), index=True)
    model: Mapped[str] = mapped_column(String(20))
    predicted: Mapped[int] = mapped_column(Integer)
    low: Mapped[int] = mapped_column(Integer)
    high: Mapped[int] = mapped_column(Integer)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=uk_now)

    __table_args__ = (
        UniqueConstraint("date", "product_id", "model", name="uq_forecasts_date_product_id_model"),
        CheckConstraint(one_of("model", FORECAST_MODELS), name="model_known"),
        CheckConstraint("low <= predicted AND predicted <= high", name="range_holds_prediction"),
    )


class BakePlan(Base):
    """What Margot suggested baking and what staff decided, per product per day.
    Filled from Prompt 4."""

    __tablename__ = "bake_plans"

    for_date: Mapped[date] = mapped_column(Date, primary_key=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"), primary_key=True)
    suggested: Mapped[int] = mapped_column(Integer)
    planned: Mapped[int] = mapped_column(Integer)
    approved_at: Mapped[datetime | None] = mapped_column(DateTime)
    approved_by: Mapped[str | None] = mapped_column(String(120))

    __table_args__ = (CheckConstraint("suggested >= 0 AND planned >= 0", name="counts_not_negative"),)


class Chat(Base):
    """A conversation with Margot: a customer on the website, or staff on the dashboard.
    `is_sample` marks the made-up chats the seed script adds for the demo."""

    __tablename__ = "chats"

    id: Mapped[int] = mapped_column(primary_key=True)
    kind: Mapped[str] = mapped_column(String(20))
    started_at: Mapped[datetime] = mapped_column(DateTime, index=True)
    status: Mapped[str] = mapped_column(String(20))
    topic: Mapped[str | None] = mapped_column(String(80))
    note: Mapped[str | None] = mapped_column(Text)
    draft: Mapped[str | None] = mapped_column(Text)
    is_sample: Mapped[bool] = mapped_column(Boolean, default=False)

    messages: Mapped[list["ChatMessage"]] = relationship(
        back_populates="chat", cascade="all, delete-orphan", order_by="ChatMessage.id"
    )

    __table_args__ = (
        CheckConstraint(one_of("kind", CHAT_KINDS), name="kind_known"),
        CheckConstraint(one_of("status", CHAT_STATUSES), name="status_known"),
    )


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id: Mapped[int] = mapped_column(primary_key=True)
    chat_id: Mapped[int] = mapped_column(ForeignKey("chats.id", ondelete="CASCADE"), index=True)
    role: Mapped[str] = mapped_column(String(20))
    text: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime)

    chat: Mapped[Chat] = relationship(back_populates="messages")

    __table_args__ = (CheckConstraint(one_of("role", MESSAGE_ROLES), name="role_known"),)
