"""API regression tests against isolated temporary SQLite databases."""
import sys
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from backend.app import main
from backend.app.db import get_engine


@pytest.fixture
def client(tmp_path, monkeypatch):
    engine = get_engine(f"sqlite:///{(tmp_path / 'api.db').as_posix()}")
    monkeypatch.setattr(main, "engine", engine)
    monkeypatch.delenv("TAKE_OWNERSHIP_TEST", raising=False)
    with TestClient(main.app) as c:
        yield c
    engine.dispose()


def payload(product_id=1, quantity=1):
    return {
        "customer": {"name": "Test Customer", "phone": "0901234567", "email": "test@example.com", "address": "Test Street"},
        "items": [{"product_id": product_id, "quantity": quantity}],
    }


def product_payload(**updates):
    data = {"name": "Test Laptop", "category": "Laptop", "grade": "A", "battery": 90,
            "price": 500000, "stock": 3, "description": "Test device", "image": None}
    data.update(updates)
    return data


def stock(client, pid=1):
    response = client.get(f"/api/products/{pid}")
    assert response.status_code == 200
    return response.json()["stock"]


def test_fresh_database_and_filters(client):
    products = client.get("/api/products").json()
    assert len(products) == 10
    assert {p["id"] for p in products} == {f"d{i:02d}" for i in range(1, 11)}
    assert client.get("/api/orders").json() == []
    assert len(client.get("/api/products", params={"search": "macbook"}).json()) == 1
    assert len(client.get("/api/products", params={"category": "Laptop"}).json()) == 3
    assert all(p["grade"] == "A" for p in client.get("/api/products", params={"grade": "A"}).json())
    assert client.post("/api/admin/seed").status_code == 403


@pytest.mark.parametrize("field,value", [("name", " "), ("phone", "123"), ("email", "invalid"), ("address", "")])
def test_invalid_customer(client, field, value):
    body = payload()
    body["customer"][field] = value
    assert client.post("/api/orders", json=body).status_code == 422
    assert client.get("/api/orders").json() == []
    assert stock(client) == 4


def test_empty_and_duplicate_order(client):
    body = payload()
    body["items"] = []
    assert client.post("/api/orders", json=body).status_code == 422
    body["items"] = [{"product_id": 1, "quantity": 3}] * 2
    assert client.post("/api/orders", json=body).status_code == 422
    assert stock(client) == 4
    assert client.get("/api/orders").json() == []


@pytest.mark.parametrize("pid,quantity", [(1, 5), (3, 1)])
def test_reject_unavailable_stock(client, pid, quantity):
    before = stock(client, pid)
    assert client.post("/api/orders", json=payload(pid, quantity)).status_code == 400
    assert stock(client, pid) == before
    assert client.get("/api/orders").json() == []


def test_order_shipping_lookup_and_cancel_once(client):
    response = client.post("/api/orders", json=payload("d09", 2))
    assert response.status_code == 200, response.text
    order = response.json()
    assert order["order_code"].startswith("TO-")
    assert order["shipping_fee"] == 30000
    assert order["total"] == 410000
    assert order["status"] == "New"
    assert order["items"][0]["product_id"] == "d09"
    assert stock(client, 9) == 28
    assert client.get("/api/orders", params={"phone": "0901234567"}).json()[0]["id"] == order["id"]
    path = f"/api/orders/{order['id']}/status"
    assert client.put(path, json={"status": "Cancelled"}).status_code == 200
    assert stock(client, 9) == 30
    assert client.put(path, json={"status": "Cancelled"}).status_code == 200
    assert client.put(path, json={"status": "New"}).status_code == 400
    assert stock(client, 9) == 30
    assert client.get("/api/admin/overview").json()["revenue"] == 0
    assert client.get("/api/admin/overview").json()["order_count"] == 1


@pytest.mark.parametrize("battery", [None, -1, 101, 12.5])
def test_device_battery_validation(client, battery):
    assert client.post("/api/products", json=product_payload(battery=battery)).status_code == 422


def test_product_create_and_edit(client):
    assert client.post("/api/products", json=product_payload(category="Accessory", battery=80)).status_code == 422
    response = client.post("/api/products", json=product_payload())
    assert response.status_code == 200, response.text
    pid = response.json()["id"]
    assert pid.startswith("d")
    path = f"/api/products/{pid}"
    assert client.put(path, json={"battery": 101}).status_code == 422
    assert client.put(path, json={"category": "Accessory"}).status_code == 422
    result = client.put(path, json={"category": "Accessory", "battery": None, "image": None})
    assert result.status_code == 200, result.text
    assert result.json()["battery"] is None
    assert client.get(path).json()["category"] == "Accessory"


def test_restart_does_not_reset_existing_data(client):
    assert client.put("/api/products/1", json={"stock": 2}).status_code == 200
    with TestClient(main.app) as restarted:
        assert stock(restarted) == 2


def test_admin_image_validation(client):
    assert client.post("/api/products", json=product_payload(image="images/missing.jpg")).status_code == 422
    response = client.post("/api/products", json=product_payload(image="/images/macbook-air-m1.jpg"))
    assert response.status_code == 200, response.text
    assert response.json()["image"] == "images/macbook-air-m1.jpg"
    assert client.get("/images/macbook-air-m1.jpg").status_code == 200
