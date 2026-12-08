from fastapi.testclient import TestClient

from app.modules.mcp import token

LAN = ("172.30.32.1", 50000)  # HA itself, on the add-ons' internal network


def make_zone(api, name, parent_id=None):
    return api.post("/api/locations", json={"name": name, "parent_id": parent_id}).json()["id"]


def make_item(api, name, status="need", location_id=None):
    data = {"name": name, "status": status, "location_id": location_id}
    return api.post("/api/items", json=data).json()["id"]


def lists(api):
    return {entry["name"]: entry for entry in api.get("/api/todo/lists").json()}


def test_a_list_per_zone_plus_unassigned(api):
    home = make_zone(api, "Home")
    shed = make_zone(api, "Shed")
    pantry = make_zone(api, "Pantry", parent_id=home)
    make_item(api, "Milk", "low", pantry)
    make_item(api, "Hammer", "have", shed)
    make_item(api, "Tape", "out")

    result = lists(api)
    assert list(result) == ["Home", "Shed", "Unassigned"]
    assert result["Home"]["zone_id"] == home
    assert [(i["name"], i["description"]) for i in result["Home"]["items"]] == [("Milk", "Low")]
    assert result["Shed"]["items"] == []
    assert result["Unassigned"]["zone_id"] == 0
    assert [i["name"] for i in result["Unassigned"]["items"]] == ["Tape"]


def test_unassigned_is_listed_even_when_empty(api):
    assert lists(api)["Unassigned"]["items"] == []


def test_adding_creates_a_need_item_in_the_inbox(api):
    home = make_zone(api, "Home")
    res = api.post(f"/api/todo/lists/{home}/items", json={"name": " Eggs "})
    assert res.status_code == 201
    item = api.get(f"/api/items/{res.json()['id']}").json()
    assert (item["name"], item["status"], item["location_id"], item["in_inbox"]) == (
        "Eggs",
        "need",
        home,
        True,
    )
    loose = api.post("/api/todo/lists/0/items", json={"name": "Glue"}).json()
    assert api.get(f"/api/items/{loose['id']}").json()["location_id"] is None


def test_adding_to_a_sub_location_or_missing_zone_is_404(api):
    home = make_zone(api, "Home")
    pantry = make_zone(api, "Pantry", parent_id=home)
    assert api.post(f"/api/todo/lists/{pantry}/items", json={"name": "x"}).status_code == 404
    assert api.post("/api/todo/lists/999/items", json={"name": "x"}).status_code == 404


def test_ticking_off_marks_it_have(api):
    item = make_item(api, "Milk", "out")
    assert api.patch(f"/api/todo/items/{item}", json={"done": True}).status_code == 204
    assert api.get(f"/api/items/{item}").json()["status"] == "have"
    assert lists(api)["Unassigned"]["items"] == []


def test_done_false_or_on_a_have_item_changes_nothing(api):
    item = make_item(api, "Milk", "low")
    api.patch(f"/api/todo/items/{item}", json={"done": False})
    assert api.get(f"/api/items/{item}").json()["status"] == "low"


def test_rename(api):
    item = make_item(api, "Mlik")
    api.patch(f"/api/todo/items/{item}", json={"name": "Milk"})
    assert api.get(f"/api/items/{item}").json()["name"] == "Milk"
    assert api.patch("/api/todo/items/999", json={"name": "x"}).status_code == 404


def test_outside_ingress_the_token_opens_the_todo_api_only(api):
    client = TestClient(api.app, client=LAN)
    assert client.get("/api/todo/lists").status_code == 401
    auth = {"authorization": f"Bearer {token.get_token()}"}
    assert client.get("/api/todo/lists", headers=auth).status_code == 200
    assert client.get("/api/items", headers=auth).status_code == 403
    assert client.get("/api/todo", headers=auth).status_code == 403
    assert client.get("/api/todo/../items", headers=auth).status_code != 200
