import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.models import Template
from app.main import app


@pytest.fixture
def client():
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=test_engine,
    )
    Base.metadata.create_all(bind=test_engine)
    with sessionmaker(bind=test_engine)() as db:
        db.add_all([
            Template(name='Modern Developer', slug='modern-developer', description='For developers'),
            Template(name='Minimal Professional', slug='minimal-professional', description='Minimal'),
            Template(name='Creative Visual', slug='creative-visual', description='For visual work'),
        ])
        db.commit()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()


def register(client, email="person@example.com", password="SecurePass123"):
    return client.post("/register", json={
        "full_name": "Portfolio Person",
        "email": email,
        "password": password,
    })


@pytest.fixture
def registered_user(client):
    response = register(client)
    assert response.status_code == 201
    return response.json()


@pytest.fixture
def auth_headers(client, registered_user):
    login = client.post("/login", json={
        "email": registered_user["email"],
        "password": "SecurePass123",
    })
    assert login.status_code == 200
    return {"Authorization": f"Bearer {login.json()['access_token']}"}
