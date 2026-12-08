"""The shopping list as Home Assistant to-do lists: one per zone, plus "Unassigned".

Read from the computed shopping list. Ticking an item off in HA is "Got it"; adding one
creates a need-to-get item in that zone, in the inbox for sorting.
"""

from sqlalchemy.orm import Session

from app.core.errors import NotFoundError
from app.modules.items import service as items
from app.modules.items.models import ItemStatus
from app.modules.items.schemas import ItemCreate, ItemUpdate
from app.modules.locations import service as locations
from app.modules.shopping import service as shopping
from app.modules.shopping.schemas import ShoppingItem
from app.modules.todo.schemas import TodoItem, TodoItemCreate, TodoItemUpdate, TodoList

UNASSIGNED = 0


def _describe(item: ShoppingItem) -> str:
    parts = [item.status.value.capitalize()]
    if item.shops:
        parts.append(", ".join(shop.name for shop in item.shops))
    if item.projects:
        parts.append(", ".join(project.name for project in item.projects))
    return " · ".join(parts)


def todo_lists(session: Session) -> list[TodoList]:
    """Every zone, even when empty, then "Unassigned", always (HA keeps a list per zone)."""
    lists = shopping.shopping_lists(session)
    result = [
        TodoList(
            zone_id=entry.zone.id if entry.zone else UNASSIGNED,
            name=entry.zone.name if entry.zone else "Unassigned",
            items=[TodoItem(id=i.id, name=i.name, description=_describe(i)) for i in entry.items],
        )
        for entry in lists
    ]
    if not any(entry.zone_id == UNASSIGNED for entry in result):
        result.append(TodoList(zone_id=UNASSIGNED, name="Unassigned", items=[]))
    return result


def add_item(session: Session, zone_id: int, data: TodoItemCreate) -> TodoItem:
    location_id = None
    if zone_id != UNASSIGNED:
        if locations.get_location(session, zone_id).parent_id is not None:
            raise NotFoundError(f"Zone {zone_id} not found")
        location_id = zone_id
    item = items.create_item(
        session,
        ItemCreate(name=data.name, status=ItemStatus.NEED, location_id=location_id, in_inbox=True),
    )
    return TodoItem(id=item.id, name=item.name, description="Need")


def update_item(session: Session, item_id: int, data: TodoItemUpdate) -> None:
    item = items.get_item(session, item_id)
    changes: dict = {}
    if data.name is not None and data.name != item.name:
        changes["name"] = data.name
    # Only items on the list can be bought; ticking a "have" item again changes nothing.
    if data.done and item.status in shopping.TO_BUY:
        changes["status"] = ItemStatus.HAVE
    if changes:
        items.update_item(session, item_id, ItemUpdate(**changes))
