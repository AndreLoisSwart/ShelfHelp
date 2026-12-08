"""One to-do list per Shelf-help zone, plus "Unassigned".

Ticking an item off (or deleting it) marks it bought in Shelf-help, so it drops off.
Adding one creates a need-to-get item in that zone, in Shelf-help's inbox.
"""

from homeassistant.components.todo import (
    TodoItem,
    TodoItemStatus,
    TodoListEntity,
    TodoListEntityFeature,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .coordinator import ShelfHelpConfigEntry, ShelfHelpCoordinator


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ShelfHelpConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data
    known: set[int] = set()

    @callback
    def add_new_zones() -> None:
        new = [zone_id for zone_id in coordinator.data if zone_id not in known]
        known.update(new)
        if new:
            async_add_entities(ShelfHelpTodoList(coordinator, zone_id) for zone_id in new)

    add_new_zones()
    entry.async_on_unload(coordinator.async_add_listener(add_new_zones))


class ShelfHelpTodoList(CoordinatorEntity[ShelfHelpCoordinator], TodoListEntity):
    _attr_supported_features = (
        TodoListEntityFeature.CREATE_TODO_ITEM
        | TodoListEntityFeature.UPDATE_TODO_ITEM
        | TodoListEntityFeature.DELETE_TODO_ITEM
    )

    def __init__(self, coordinator: ShelfHelpCoordinator, zone_id: int) -> None:
        super().__init__(coordinator)
        self.zone_id = zone_id
        self._attr_unique_id = f"{coordinator.config_entry.entry_id}_zone_{zone_id}"
        self._attr_icon = "mdi:cart-outline"

    @property
    def _list(self) -> dict | None:
        return self.coordinator.data.get(self.zone_id)

    @property
    def available(self) -> bool:
        # A zone deleted in Shelf-help leaves its list unavailable; remove it in HA.
        return super().available and self._list is not None

    @property
    def name(self) -> str:
        return self._list["name"] if self._list else f"Shelf-help zone {self.zone_id}"

    @property
    def todo_items(self) -> list[TodoItem] | None:
        if self._list is None:
            return None
        return [
            TodoItem(
                uid=str(item["id"]),
                summary=item["name"],
                description=item["description"],
                status=TodoItemStatus.NEEDS_ACTION,
            )
            for item in self._list["items"]
        ]

    async def async_create_todo_item(self, item: TodoItem) -> None:
        await self.coordinator.client.add_item(self.zone_id, item.summary or "")
        await self.coordinator.async_refresh()

    async def async_update_todo_item(self, item: TodoItem) -> None:
        current = {i["id"]: i for i in self._list["items"]} if self._list else {}
        before = current.get(int(item.uid))
        name = item.summary if before is None or item.summary != before["name"] else None
        done = True if item.status == TodoItemStatus.COMPLETED else None
        await self.coordinator.client.update_item(int(item.uid), name=name, done=done)
        await self.coordinator.async_refresh()

    async def async_delete_todo_items(self, uids: list[str]) -> None:
        # Nothing is deleted in Shelf-help from HA: a removed item counts as bought.
        for uid in uids:
            await self.coordinator.client.update_item(int(uid), done=True)
        await self.coordinator.async_refresh()
