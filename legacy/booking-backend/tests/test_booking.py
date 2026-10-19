import pytest
from httpx import AsyncClient

from backend import server, db
from backend.models import BookingCreate, BookingUpdate
import asyncio


@pytest.fixture(autouse=True)
async def clear_db():
    # drop bookings collection before each test
    await db.get_db().bookings.delete_many({})
    yield
    await db.get_db().bookings.delete_many({})


@pytest.fixture
async def client():
    async with AsyncClient(app=server.app, base_url="http://test") as ac:
        yield ac


async def test_create_and_get_booking(client: AsyncClient):
    booking_data = {
        "customer_name": "Alice",
        "start_time": "2026-03-11T10:00:00+00:00",
        "end_time": "2026-03-11T11:00:00+00:00",
    }
    resp = await client.post("/api/bookings", json=booking_data)
    assert resp.status_code == 200
    created = resp.json()
    assert created["customer_name"] == "Alice"
    assert "id" in created

    # fetch single
    resp2 = await client.get(f"/api/bookings/{created['id']}")
    assert resp2.status_code == 200
    fetched = resp2.json()
    assert fetched == created


async def test_list_bookings(client: AsyncClient):
    # create two
    for name in ["Bob", "Carol"]:
        await client.post(
            "/api/bookings",
            json={
                "customer_name": name,
                "start_time": "2026-03-12T09:00:00+00:00",
            },
        )
    resp = await client.get("/api/bookings")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)
    assert len(data) == 2


async def test_update_and_delete_booking(client: AsyncClient):
    booking_data = {
        "customer_name": "Dave",
        "start_time": "2026-03-13T14:00:00+00:00",
    }
    resp = await client.post("/api/bookings", json=booking_data)
    booking = resp.json()

    update = {"status": "confirmed"}
    resp2 = await client.put(f"/api/bookings/{booking['id']}", json=update)
    assert resp2.status_code == 200
    updated = resp2.json()
    assert updated["status"] == "confirmed"

    resp3 = await client.delete(f"/api/bookings/{booking['id']}")
    assert resp3.status_code == 200
    assert resp3.json()["status"] == "deleted"

    # ensure not found
    resp4 = await client.get(f"/api/bookings/{booking['id']}")
    assert resp4.status_code == 404
