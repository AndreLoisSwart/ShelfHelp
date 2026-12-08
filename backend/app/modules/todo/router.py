from fastapi import APIRouter

from app.core.db import SessionDep
from app.modules.todo import service
from app.modules.todo.schemas import TodoItem, TodoItemCreate, TodoItemUpdate, TodoList

# Used by the Home Assistant integration (ha/custom_components/shelf_help). Reachable
# outside Ingress with the access token (app/core/access.py).
router = APIRouter(prefix="/todo", tags=["todo"])


@router.get("/lists")
def list_todo_lists(session: SessionDep) -> list[TodoList]:
    """The shopping list per zone, as HA to-do lists. zone_id 0 is "Unassigned"."""
    return service.todo_lists(session)


@router.post("/lists/{zone_id}/items", status_code=201)
def add_todo_item(zone_id: int, data: TodoItemCreate, session: SessionDep) -> TodoItem:
    """Adds a need-to-get item to the zone (0: no location), in the inbox for sorting."""
    return service.add_item(session, zone_id, data)


@router.patch("/items/{item_id}", status_code=204)
def update_todo_item(item_id: int, data: TodoItemUpdate, session: SessionDep) -> None:
    """Renames the item, or with done=true marks it bought ("have")."""
    service.update_item(session, item_id, data)
