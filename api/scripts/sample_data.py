"""Builds 12 months of made-up trading data for the staff dashboard. No database here:
scripts/seed.py writes the result, and tests/test_sample_data.py checks it.

How a day's sales are made, for each product:
  expected = base x weekday x season x (bank holiday or Christmas) x (hot or cold drink tilt)
  demand   = expected x the day's weather x product noise, then a Poisson draw (whole items)
Demand is spread over the opening hours with a curve per product (croissants early, bread
at lunch, cakes in the afternoon). For shelf products, staff bake a slightly wrong guess at
`expected`; when demand is higher than what was baked, the product sells out and the
rest of the demand is lost. The database stores only what was sold, as a real till would.

Pre-orders are baked on top of the shelf stock and set aside, and are paid when ordered, so
they are not in daily_stock or hourly_sales. The counter forecast (Prompt 5) is then a
forecast of counter sales only, and the bake plan adds pre-orders on top.

Everything comes from one random.Random(seed), so the same inputs always give the same data.
"""

from __future__ import annotations

import math
import random
import re
from collections import Counter
from dataclasses import dataclass, field
from datetime import date, datetime, time, timedelta
from typing import Any

SEED = 42
END = date(2027, 1, 21)  # the dashboard's "today", a Thursday
NOW = time(14, 0)  # today's sales stop here, as on the dashboard
DAYS = 365

# England and Wales bank holidays in the range (gov.uk/bank-holidays). Boxing Day 2026 is a
# Saturday, so its bank holiday moves to Monday 28 December.
BANK_HOLIDAYS = {
    date(2026, 4, 3): "Good Friday",
    date(2026, 4, 6): "Easter Monday",
    date(2026, 5, 4): "Early May bank holiday",
    date(2026, 5, 25): "Spring bank holiday",
    date(2026, 8, 31): "Summer bank holiday",
    date(2026, 12, 25): "Christmas Day",
    date(2026, 12, 28): "Boxing Day (substitute day)",
    date(2027, 1, 1): "New Year's Day",
}
CLOSED = {date(2026, 12, 25), date(2027, 1, 1)}

# The dashboard's shelf at 14:00 on END, (baked, sold), exactly as in the website's mock.ts, so
# the Overview and Margot's saved answers ("8 butter croissants left") still hold on this data.
# The last three aren't on the Overview: their baked count is from the bake plan.
TODAY_SHELF = {
    "butter-croissant": (90, 82),
    "classic-sourdough": (48, 37),
    "pain-au-chocolat": (60, 41),
    "classic-baguette": (60, 30),
    "berry-tart": (24, 12),
    "cheddar-pretzel": (30, 12),
    "whole-wheat-sourdough": (24, 13),
    "olive-rosemary-sourdough": (18, 10),
    "vegan-brownie": (20, 7),
}

# Monday to Sunday, relative to Friday (same pattern as the dashboard mock).
WEEKDAY = (0.80, 0.84, 0.86, 0.93, 1.00, 1.30, 1.18)
SUNDAY = WEEKDAY[6]

# Mid-month level of trade: quiet January, a summer-holiday dip in August, busy December.
SEASON = (0.90, 0.92, 0.97, 1.00, 1.03, 1.02, 0.98, 0.90, 1.00, 1.02, 1.04, 1.12)

WEATHER_SPREAD = 0.07  # one shared factor a day: a wet Tuesday is quieter for everything
PRODUCT_SPREAD = 0.06  # extra day-to-day wobble per product
BAKE_BUFFER = 1.18  # staff bake a little over what they expect...
BAKE_SPREAD = 0.06  # ...but their guess is off by about this much

# Weight of each opening hour per curve: gaussian bumps (peak hour, width, height) on a floor.
CURVES: dict[str, tuple[float, list[tuple[float, float, float]]]] = {
    "morning": (0.12, [(8.5, 1.4, 1.0), (15.0, 1.5, 0.35)]),
    "coffee": (0.15, [(8.5, 1.3, 1.0), (15.0, 1.6, 0.6)]),
    "lunch": (0.15, [(12.5, 1.8, 1.0), (17.0, 1.2, 0.4)]),
    "afternoon": (0.10, [(15.0, 1.8, 1.0)]),
    "brunch": (0.0, [(10.5, 1.6, 1.0)]),
    "evening": (0.0, [(17.5, 1.0, 1.0)]),
    "allday": (1.0, []),
}
CURVE_HOURS = {"brunch": range(8, 14), "evening": range(16, 24)}  # served only then


@dataclass(frozen=True)
class Profile:
    slug: str
    base: float  # expected sales on an ordinary Friday in April
    curve: str
    batch: int | None = None  # shelf products are baked in multiples of this; None = made to order
    tilt: str | None = None  # "hot" or "cold": drinks that follow the weather of the season


# Keyed by the name in Sanity. A product Sanity adds later gets slugify(name) and DEFAULT.
PROFILES: dict[str, Profile] = {
    "Butter croissant": Profile("butter-croissant", 100, "morning", batch=6),
    "Pain au chocolat": Profile("pain-au-chocolat", 62, "morning", batch=6),
    "Classic sourdough loaf": Profile("classic-sourdough", 50, "lunch", batch=2),
    "Whole wheat sourdough": Profile("whole-wheat-sourdough", 24, "lunch", batch=2),
    "Olive and rosemary sourdough": Profile("olive-rosemary-sourdough", 18, "lunch", batch=2),
    "Classic baguette": Profile("classic-baguette", 56, "lunch", batch=4),
    "Cheddar stuffed pretzel": Profile("cheddar-pretzel", 24, "lunch", batch=2),
    "Berry tart": Profile("berry-tart", 23, "afternoon", batch=2),
    "Vegan brownie": Profile("vegan-brownie", 20, "afternoon", batch=2),
    "Coffee": Profile("coffee", 90, "coffee", tilt="hot"),
    "Flat white": Profile("flat-white", 65, "coffee", tilt="hot"),
    "Fresh juice": Profile("fresh-juice", 22, "lunch", tilt="cold"),  # split across sizes
    "Healthy smoothie": Profile("healthy-smoothie", 12, "lunch", tilt="cold"),
    "Hot chocolate": Profile("hot-chocolate", 22, "afternoon", tilt="hot"),
    "Wine": Profile("wine", 8, "evening"),
    "Chocolate chip cookie cake, slice": Profile("cookie-cake-slice", 14, "afternoon"),
    "Lemon & poppy seed loaf": Profile("lemon-poppy-seed-loaf", 12, "afternoon"),
    "Sourdough toast & cultured butter": Profile("sourdough-toast", 12, "brunch"),
    "Croque monsieur": Profile("croque-monsieur", 12, "brunch"),
    "Eggs on toast": Profile("eggs-on-toast", 12, "brunch"),
    "Granola bowl": Profile("granola-bowl", 8, "brunch"),
}
DEFAULT = Profile("", 10, "allday")
SIZE_SHARE = {"small": 0.35, "medium": 0.45, "large": 0.20}


@dataclass(frozen=True)
class ProductRow:
    slug: str
    name: str
    category: str
    price_pence: int
    on_shelf: bool
    profile: Profile = field(compare=False, repr=False)


@dataclass(frozen=True)
class SaleRow:
    date: date
    hour: int
    slug: str
    quantity: int
    amount_pence: int


@dataclass(frozen=True)
class StockRow:
    date: date
    slug: str
    baked: int
    sold: int
    left_over: int
    sold_out_at: time | None


@dataclass(frozen=True)
class PreOrderRow:
    collect_on: date
    collect_from: time
    customer_name: str
    contact: str
    via: str
    confirmed: bool
    created_at: datetime
    lines: tuple[tuple[str, int], ...]  # (slug, quantity)


@dataclass(frozen=True)
class ChatRow:
    started_at: datetime
    status: str
    topic: str
    note: str
    draft: str | None
    messages: tuple[tuple[str, str], ...]  # (role, text)


@dataclass
class SampleData:
    products: list[ProductRow]
    sales: list[SaleRow]
    stock: list[StockRow]
    pre_orders: list[PreOrderRow]
    chats: list[ChatRow]


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def products_from_content(content: dict[str, Any]) -> list[ProductRow]:
    """One row per menu item in Sanity, and one per size for items sold in sizes."""
    rows: list[ProductRow] = []
    for category in content["menu"]:
        for item in category.get("items", []):
            known = PROFILES.get(item["name"])
            profile = known or Profile(slugify(item["name"]), DEFAULT.base, DEFAULT.curve)
            if item.get("price") is not None:
                rows.append(
                    ProductRow(profile.slug, item["name"], category["slug"], round(item["price"] * 100), profile.batch is not None, profile)
                )
                continue
            sizes = item.get("sizes") or []
            for size in sizes:
                label = size["label"].lower()
                share = SIZE_SHARE.get(label, 1 / len(sizes))
                sized = Profile(f"{profile.slug}-{slugify(label)}", profile.base * share, profile.curve, None, profile.tilt)
                rows.append(ProductRow(sized.slug, f"{item['name']}, {label}", category["slug"], round(size["price"] * 100), False, sized))
    return rows


def opening_hours(day: date, settings: dict[str, Any]) -> range:
    """Hours the till is open (hour 7 = 07:00 to 08:00). Bank holidays use weekend hours."""
    if day in CLOSED:
        return range(0)
    weekend = day.weekday() >= 5 or day in BANK_HOLIDAYS
    hours = settings["weekendHours" if weekend else "weekdayHours"]
    return range(int(hours["open"][:2]), int(hours["close"][:2]))


def season(day: date) -> float:
    """SEASON is the level in mid-month; in between, move in a straight line."""
    anchors = [(date(day.year + y, m + 1, 15), SEASON[m]) for y in (-1, 0, 1) for m in range(12)]
    for (d0, v0), (d1, v1) in zip(anchors, anchors[1:]):
        if d0 <= day < d1:
            return v0 + (v1 - v0) * (day - d0).days / (d1 - d0).days
    raise AssertionError("unreachable")


def special_day(day: date) -> float:
    """Christmas trade on top of the season, and bank holidays trading like a Sunday."""
    if day.month == 12 and 14 <= day.day <= 24:
        return 1.0 + 0.2 * (day.day - 13) / 11 + (0.12 if day.day == 24 else 0)
    if day.month == 12 and day.day >= 27:
        return 0.85
    if day in BANK_HOLIDAYS:
        return SUNDAY / WEEKDAY[day.weekday()]
    return 1.0


def tilt(profile: Profile, day: date) -> float:
    """Hot drinks sell more in winter, cold ones in summer. +1 in mid-January, -1 in mid-July."""
    winter = math.cos(2 * math.pi * (day.timetuple().tm_yday - 15) / 365)
    if profile.tilt == "hot":
        return 1 + (0.25 if profile.slug == "hot-chocolate" else 0.10) * winter
    if profile.tilt == "cold":
        return 1 - 0.30 * winter
    return 1.0


def expected(profile: Profile, day: date) -> float:
    return profile.base * WEEKDAY[day.weekday()] * season(day) * special_day(day) * tilt(profile, day)


def hour_weights(curve: str, hours: range) -> list[float]:
    floor, bumps = CURVES[curve]
    allowed = CURVE_HOURS.get(curve, range(24))
    return [
        (floor + sum(h * math.exp(-(((hour + 0.5) - peak) ** 2) / (2 * width**2)) for peak, width, h in bumps)) * (hour in allowed)
        for hour in hours
    ]


def poisson(rng: random.Random, mean: float) -> int:
    """Whole items from an average: Knuth's method for small means, a rounded normal otherwise."""
    if mean <= 0:
        return 0
    if mean > 40:
        return max(0, round(rng.gauss(mean, math.sqrt(mean))))
    limit, k, p = math.exp(-mean), 0, 1.0
    while True:
        p *= rng.random()
        if p <= limit:
            return k
        k += 1


def bake_amount(rng: random.Random, profile: Profile, day: date) -> int:
    assert profile.batch
    guess = expected(profile, day) * BAKE_BUFFER * math.exp(rng.gauss(0, BAKE_SPREAD))
    return max(profile.batch, profile.batch * round(guess / profile.batch))


def sell_day(
    rng: random.Random, row: ProductRow, day: date, hours: range, weather: float, stop: time | None
) -> tuple[list[SaleRow], StockRow | None]:
    """One product's day: demand spread over the hours, cut off when the shelf is empty."""
    profile = row.profile
    baked = bake_amount(rng, profile, day) if row.on_shelf else None
    demand = poisson(rng, expected(profile, day) * weather * math.exp(rng.gauss(0, PRODUCT_SPREAD)))
    weights = hour_weights(profile.curve, hours)
    per_hour = Counter(rng.choices(list(hours), weights, k=demand)) if demand and sum(weights) else Counter()

    sales: list[SaleRow] = []
    left = baked
    sold_out_at: time | None = None
    for hour in hours:
        if stop and hour >= stop.hour:
            break
        wanted = per_hour[hour]
        sold = wanted if left is None else min(wanted, left)
        if sold:
            sales.append(SaleRow(day, hour, row.slug, sold, sold * row.price_pence))
        if left is not None and sold:
            left -= sold
            if left == 0:
                # The last one went this hour: place it within the hour by how much of the
                # hour's demand it met, to the nearest 5 minutes.
                sold_out_at = time(hour, min(55, 5 * int(12 * sold / wanted)))
    stock = None
    if baked is not None:
        total = baked - left
        stock = StockRow(day, row.slug, baked, total, left, sold_out_at if left == 0 else None)
    return sales, stock


def fixed_today(rng: random.Random, row: ProductRow, day: date, hours: range, now: time) -> tuple[list[SaleRow], StockRow]:
    """TODAY_SHELF for one product, its sales spread over the hours so far with the usual curve."""
    baked, sold = TODAY_SHELF[row.slug]
    so_far = [h for h in hours if h < now.hour]
    per_hour = Counter(rng.choices(so_far, hour_weights(row.profile.curve, hours)[: len(so_far)], k=sold))
    sales = [SaleRow(day, h, row.slug, per_hour[h], per_hour[h] * row.price_pence) for h in so_far if per_hour[h]]
    return sales, StockRow(day, row.slug, baked, sold, baked - sold, None)


FIRST_NAMES = (
    "Amara", "Daniel", "Priya", "Tom", "Elise", "Hugo", "Sofia", "James", "Leila", "Owen", "Grace",
    "Mateo", "Hannah", "Kofi", "Ruth", "Sam", "Isla", "Ravi", "Chloe", "Felix", "Nadia", "Ben",
)
INITIALS = "ABCDEFGHJKLMNOPRSTW"
PRE_ORDER_RATE = (2, 2, 2, 3, 4, 6, 5)  # a day's pre-orders on average, Monday to Sunday
PRE_ORDER_PICKS: dict[str, tuple[float, tuple[int, ...]]] = {  # slug: (how often, quantities)
    "butter-croissant": (0.26, (4, 6, 6, 8, 12)),
    "pain-au-chocolat": (0.16, (4, 6, 6, 12)),
    "classic-sourdough": (0.16, (1, 2, 2, 3)),
    "whole-wheat-sourdough": (0.07, (1, 2, 3)),
    "olive-rosemary-sourdough": (0.06, (1, 2)),
    "classic-baguette": (0.10, (2, 3, 4, 6)),
    "cheddar-pretzel": (0.05, (2, 4, 6)),
    "berry-tart": (0.08, (1, 2, 4)),
    "vegan-brownie": (0.06, (4, 6, 12)),
}

# Friday's pre-orders, exactly as on the dashboard mock: (time, name, lines, via, confirmed).
TOMORROW_ORDERS = (
    ("07:00", "Amara O.", (("classic-sourdough", 2),), "phone", True),
    ("07:30", "Daniel R.", (("butter-croissant", 6),), "email", True),
    ("08:00", "Priya S.", (("olive-rosemary-sourdough", 1), ("classic-baguette", 2)), "email", False),
    ("09:00", "Tom W.", (("vegan-brownie", 12),), "phone", False),
    ("10:30", "Elise M.", (("berry-tart", 4),), "phone", True),
    ("11:00", "Hugo B.", (("whole-wheat-sourdough", 3),), "email", False),
)


def contact_for(rng: random.Random, name: str, via: str) -> str:
    """Made-up contacts: Ofcom's 07700 900xxx drama range, and example.com (reserved for examples)."""
    if via == "phone":
        return f"07700 900{rng.randrange(1000):03d}"
    return f"{slugify(name).replace('-', '.')}{rng.randrange(10, 99)}@example.com"


def make_pre_orders(rng: random.Random, days: list[date], settings: dict[str, Any], shelf: set[str]) -> list[PreOrderRow]:
    picks = [s for s in PRE_ORDER_PICKS if s in shelf]
    orders: list[PreOrderRow] = []
    for day in days:
        hours = opening_hours(day, settings)
        if not hours:
            continue
        rate = PRE_ORDER_RATE[day.weekday()] * (3 if (day.month, day.day) == (12, 24) else 1.5 if day.month == 12 and day.day >= 18 else 1)
        for _ in range(poisson(rng, rate)):
            name = f"{rng.choice(FIRST_NAMES)} {rng.choice(INITIALS)}."
            via = "phone" if rng.random() < 0.55 else "email"
            chosen = rng.sample(picks, k=min(len(picks), rng.choice((1, 1, 1, 2, 2, 3))))
            lines = tuple((slug, rng.choice(PRE_ORDER_PICKS[slug][1])) for slug in chosen)
            start = hours.start * 60
            collect = start + 30 * rng.randrange(0, (12 * 60 - start) // 30 + 1)
            created = datetime.combine(day - timedelta(days=rng.randint(1, 6)), time(rng.randint(8, 19), rng.randrange(0, 60)))
            orders.append(PreOrderRow(day, time(collect // 60, collect % 60), name, contact_for(rng, name, via), via, True, created, lines))
    return orders


def tomorrow_orders(rng: random.Random, end: date, now: time) -> list[PreOrderRow]:
    tomorrow = end + timedelta(days=1)
    rows = []
    for i, (at, name, lines, via, confirmed) in enumerate(TOMORROW_ORDERS):
        created = datetime.combine(end - timedelta(days=2 - i // 3), time(9 + i, 15))
        rows.append(PreOrderRow(tomorrow, time.fromisoformat(at), name, contact_for(rng, name, via), via, confirmed, min(created, datetime.combine(end, now)), lines))
    return rows


def sample_chats(end: date, settings: dict[str, Any]) -> list[ChatRow]:
    """The five made-up inbox chats from the dashboard mock, on the dashboard's "today"."""
    phone, email = settings.get("phone", ""), settings.get("email", "")
    chats = [
        ("09:34", "answered", "Menu and prices", "Answered from the menu in Sanity.", None, (
            ("customer", "What goes well with a flat white?"),
            ("margot", "A butter croissant (£3.20) or a pain au chocolat (£3.50) both go nicely with a flat white (£3.60)."),
        )),
        ("11:15", "answered", "Opening hours", "Answered from the opening hours in Sanity.", None, (
            ("customer", "Are you open on Sunday?"),
            ("margot", "Yes, we're open on Sunday from 08:00 to 18:00."),
        )),
        ("12:41", "answered", "Vegan and allergens", "Answered from the menu in Sanity.", None, (
            ("customer", "What's vegan today?"),
            ("margot", "Our vegan bakes are the classic, whole wheat and olive and rosemary sourdoughs, the classic baguette and the vegan brownie (£3.40). Please check with staff if you have allergies."),
        )),
        ("13:20", "waiting", "Menu and prices", "Passed to you because there is no price for a whole cake on the menu.",
         f"Hi, thanks for waiting. A cake for 20 would be [size and flavour] at [price]. To order for Saturday, please call {phone} or email {email} by 20:00 on Friday.", (
            ("customer", "How much is a birthday cake for 20 people? It's for Saturday."),
            ("margot", "Whole cakes aren't on our menu yet, so I've asked the team for a price. They'll reply here."),
        )),
        ("13:52", "waiting", "Vegan and allergens", "Passed to you because it is an allergen question.",
         "Hi, thanks for waiting. I've checked with our baker: [sesame in the recipe, yes or no] and [risk of traces from the kitchen]. Please ask at the counter if you'd like to see the allergen sheet.", (
            ("customer", "Is there sesame in the olive and rosemary sourdough? My son is allergic."),
            ("margot", "I don't want to guess about an allergy, so I've asked the team to check for you. Please wait for their answer before buying."),
        )),
    ]
    return [ChatRow(datetime.combine(end, time.fromisoformat(at)), status, topic, note, draft, msgs) for at, status, topic, note, draft, msgs in chats]


def generate(content: dict[str, Any], end: date = END, now: time = NOW, days: int = DAYS, seed: int = SEED) -> SampleData:
    """`days` days of trading ending on `end`, which stops at `now`; plus tomorrow's pre-orders."""
    rng = random.Random(seed)
    settings = content["settings"]
    products = products_from_content(content)
    dates = [end - timedelta(days=n) for n in range(days - 1, -1, -1)]

    sales: list[SaleRow] = []
    stock: list[StockRow] = []
    for day in dates:
        hours = opening_hours(day, settings)
        if not hours:
            continue
        weather = math.exp(rng.gauss(0, WEATHER_SPREAD))
        stop = now if day == end else None
        for row in products:
            if (day, stop) == (END, NOW) and row.slug in TODAY_SHELF:
                day_sales, day_stock = fixed_today(rng, row, day, hours, now)
            else:
                day_sales, day_stock = sell_day(rng, row, day, hours, weather, stop)
            sales.extend(day_sales)
            if day_stock:
                stock.append(day_stock)

    shelf = {p.slug for p in products if p.on_shelf}
    pre_orders = make_pre_orders(rng, dates, settings, shelf) + tomorrow_orders(rng, end, now)
    pre_orders = [o for o in pre_orders if all(slug in shelf for slug, _ in o.lines)]
    return SampleData(products, sales, stock, pre_orders, sample_chats(end, settings))
