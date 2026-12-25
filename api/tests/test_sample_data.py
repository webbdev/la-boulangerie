"""The sample data generator, without a database: repeatable, realistic in shape, and
internally consistent (hourly sales add up to the day's stock)."""

import copy
import statistics
from collections import defaultdict
from datetime import date, time

import pytest

from app.content import load_seed
from scripts import sample_data as sd


@pytest.fixture(scope="module")
def content():
    return load_seed()


@pytest.fixture(scope="module")
def data(content):
    return sd.generate(content)


def takings_by_day(data):
    days = defaultdict(int)
    for s in data.sales:
        days[s.date] += s.amount_pence
    return days


def test_same_seed_gives_the_same_data(content, data):
    again = sd.generate(content)
    assert again.sales == data.sales
    assert again.stock == data.stock
    assert again.pre_orders == data.pre_orders


def test_another_seed_gives_other_data(content, data):
    assert sd.generate(content, seed=7).sales != data.sales


def test_products_come_from_the_menu(content, data):
    names = {i["name"] for c in content["menu"] for i in c["items"]}
    assert {p.name for p in data.products if p.profile.slug in {x.slug for x in sd.PROFILES.values()}} <= names
    croissant = next(p for p in data.products if p.slug == "butter-croissant")
    assert croissant.price_pence == 320 and croissant.on_shelf and croissant.category == "baked-goods"
    assert [p.slug for p in data.products if p.slug.startswith("fresh-juice")] == ["fresh-juice-small", "fresh-juice-medium", "fresh-juice-large"]
    assert sorted(p.slug for p in data.products if p.on_shelf) == sorted(
        ["butter-croissant", "pain-au-chocolat", "classic-sourdough", "whole-wheat-sourdough", "olive-rosemary-sourdough",
         "classic-baguette", "cheddar-pretzel", "berry-tart", "vegan-brownie"]
    )


def test_a_new_product_in_sanity_gets_a_slug_and_default_demand(content):
    changed = copy.deepcopy(content)
    changed["menu"][0]["items"].append({"name": "Cardamom Bun", "price": 3.6})
    row = next(p for p in sd.products_from_content(changed) if p.name == "Cardamom Bun")
    assert (row.slug, row.price_pence, row.on_shelf, row.profile.base) == ("cardamom-bun", 360, False, sd.DEFAULT.base)


def test_covers_twelve_months_ending_on_the_dashboard_today(data):
    days = sorted(takings_by_day(data))
    assert days[0] == date(2026, 1, 22) and days[-1] == date(2027, 1, 21)


def test_closed_on_christmas_and_new_years_day(data):
    days = takings_by_day(data)
    assert date(2026, 12, 25) not in days and date(2027, 1, 1) not in days
    assert date(2026, 12, 24) in days and date(2026, 12, 28) in days


def test_sales_only_in_opening_hours(content, data):
    settings = content["settings"]
    brunch = {p.slug for p in data.products if p.profile.curve == "brunch"}
    for s in data.sales:
        assert s.hour in sd.opening_hours(s.date, settings), s
        if s.slug in brunch:
            assert 8 <= s.hour < 14, s


def test_bank_holidays_use_weekend_hours(content):
    settings = content["settings"]
    assert sd.opening_hours(date(2026, 8, 31), settings) == range(8, 18)  # a Monday
    assert sd.opening_hours(date(2026, 9, 1), settings) == range(7, 19)
    hours = {s.hour for s in sd.generate(content).sales if s.date == date(2026, 8, 31)}
    assert min(hours) == 8 and max(hours) == 17


def test_saturdays_are_busiest_and_mondays_quietest(data):
    by_weekday = defaultdict(list)
    for day, pence in takings_by_day(data).items():
        if day not in sd.BANK_HOLIDAYS and day != sd.END:
            by_weekday[day.weekday()].append(pence)
    means = {d: statistics.mean(v) for d, v in by_weekday.items()}
    assert max(means, key=means.get) == 5
    assert min(means, key=means.get) == 0


def test_december_is_busier_than_august(data):
    months = defaultdict(list)
    for day, pence in takings_by_day(data).items():
        months[(day.year, day.month)].append(pence)
    assert statistics.mean(months[(2026, 12)]) > 1.1 * statistics.mean(months[(2026, 8)])


def test_hot_chocolate_sells_more_in_winter(data):
    feb = sum(s.quantity for s in data.sales if s.slug == "hot-chocolate" and (s.date.year, s.date.month) == (2026, 2))
    jul = sum(s.quantity for s in data.sales if s.slug == "hot-chocolate" and (s.date.year, s.date.month) == (2026, 7))
    assert feb > 1.3 * jul


def test_hourly_sales_add_up_to_the_days_stock(data):
    sold = defaultdict(int)
    for s in data.sales:
        sold[(s.date, s.slug)] += s.quantity
        assert s.amount_pence == s.quantity * next(p.price_pence for p in data.products if p.slug == s.slug)
    for st in data.stock:
        assert st.sold == sold[(st.date, st.slug)]
        assert st.left_over == st.baked - st.sold >= 0


def test_some_days_sell_out(data):
    past = [s for s in data.stock if s.date < sd.END]
    sold_out = [s for s in past if s.sold_out_at]
    assert 0.1 < len(sold_out) / len(past) < 0.3
    for s in sold_out:
        assert s.left_over == 0
        last_hour = max(x.hour for x in data.sales if x.date == s.date and x.slug == s.slug)
        assert s.sold_out_at.hour == last_hour


def test_today_stops_at_now(data):
    today = [s for s in data.sales if s.date == sd.END]
    assert today and max(s.hour for s in today) < sd.NOW.hour
    assert all(s.sold_out_at is None or s.sold_out_at < sd.NOW for s in data.stock if s.date == sd.END)


def test_todays_shelf_matches_the_dashboard(data):
    today = {s.slug: (s.baked, s.sold) for s in data.stock if s.date == sd.END}
    assert today == sd.TODAY_SHELF
    assert next(s.left_over for s in data.stock if s.date == sd.END and s.slug == "butter-croissant") == 8


def test_pre_orders(data):
    shelf = {p.slug for p in data.products if p.on_shelf}
    for o in data.pre_orders:
        assert o.lines and all(slug in shelf and qty > 0 for slug, qty in o.lines)
        assert o.created_at.date() < o.collect_on
        assert o.contact.startswith("07700 900") if o.via == "phone" else o.contact.endswith("@example.com")
    friday = [o for o in data.pre_orders if o.collect_on == date(2027, 1, 22)]
    assert [o.customer_name for o in friday] == ["Amara O.", "Daniel R.", "Priya S.", "Tom W.", "Elise M.", "Hugo B."]
    assert sum(not o.confirmed for o in friday) == 3
    assert friday[0].collect_from == time(7, 0)
    assert all(o.confirmed for o in data.pre_orders if o.collect_on <= sd.END)


def test_sample_chats(data):
    assert len(data.chats) == 5
    waiting = [c for c in data.chats if c.status == "waiting"]
    assert len(waiting) == 2 and all("[" in c.draft for c in waiting)
    assert all(c.started_at.date() == sd.END and c.messages[0][0] == "customer" for c in data.chats)
