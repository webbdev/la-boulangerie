"""The guard in db_guard.py, without a database, so it is checked on every run."""

import pytest

from tests.db_guard import same_database

DIRECT = "postgresql://owner:pw@ep-cool-sun-123.eu-west-2.aws.neon.tech/neondb?sslmode=require"


@pytest.mark.parametrize(
    "other",
    [
        DIRECT,
        "postgresql://owner:pw@ep-cool-sun-123-pooler.eu-west-2.aws.neon.tech/neondb?sslmode=require",
        "postgres://owner:pw@EP-cool-sun-123.eu-west-2.aws.neon.tech:5432/neondb",
        "postgresql+psycopg://someone:else@ep-cool-sun-123.eu-west-2.aws.neon.tech/neondb",
    ],
    ids=["identical", "pooled", "other-scheme-case-and-port", "other-driver-and-user"],
)
def test_spots_the_same_database_written_differently(other):
    assert same_database(DIRECT, other)


def test_localhost_and_its_address_are_the_same():
    assert same_database("postgresql://postgres@localhost/main", "postgresql://postgres@127.0.0.1:5432/main")


@pytest.mark.parametrize(
    "other",
    [
        "postgresql://owner:pw@ep-calm-moon-456.eu-west-2.aws.neon.tech/neondb?sslmode=require",
        "postgresql://owner:pw@ep-cool-sun-123.eu-west-2.aws.neon.tech/test",
        "",
    ],
    ids=["another-branch", "another-database", "not-set"],
)
def test_allows_a_different_database(other):
    assert not same_database(DIRECT, other)
