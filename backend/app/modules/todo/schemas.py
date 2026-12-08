from pydantic import BaseModel

from app.core.schemas import Name


class TodoItem(BaseModel):
    id: int
    name: str
    # One line for HA: status, shops and open projects, e.g. "Low · Bunnings · Shed shelf".
    description: str


class TodoList(BaseModel):
    """One zone's shopping list. zone_id 0 is "Unassigned": items without a location."""

    zone_id: int
    name: str
    items: list[TodoItem]


class TodoItemCreate(BaseModel):
    name: Name


class TodoItemUpdate(BaseModel):
    """Only the fields sent are changed. done=true means bought: the item becomes "have"."""

    name: Name | None = None
    done: bool | None = None
