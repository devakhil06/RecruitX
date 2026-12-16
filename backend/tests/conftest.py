import os
import sys
from pathlib import Path

import pytest
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session
from fastapi.testclient import TestClient

BACKEND_ROOT = Path(__file__).resolve().parent.parent

if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

# Load the backend .env explicitly.
load_dotenv(BACKEND_ROOT / ".env", override=True)

database_url = os.getenv("DATABASE_URL")

if not database_url:
    raise RuntimeError("DATABASE_URL is missing from backend .env")

# Always redirect tests to the isolated test database.
test_url = make_url(database_url).set(database="recruitx_test")

if test_url.database != "recruitx_test":
    raise RuntimeError("Tests must use recruitx_test")

os.environ["DATABASE_URL"] = test_url.render_as_string(
    hide_password=False
)

# Import the application only after setting the test database URL.
from app.database import get_db
from app.main import app

test_engine = create_engine(test_url)


@pytest.fixture
def db_connection():
    connection = test_engine.connect()
    transaction = connection.begin()

    try:
        yield connection
    finally:
        transaction.rollback()
        connection.close()


@pytest.fixture
def client(db_connection):
    def override_get_db():
        db = Session(
            bind=db_connection,
            join_transaction_mode="create_savepoint"
        )
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


def pytest_sessionfinish(session, exitstatus):
    test_engine.dispose()
