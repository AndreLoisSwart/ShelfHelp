import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import ShelfHelpAuthError, ShelfHelpClient, ShelfHelpError
from .const import DOMAIN, SCAN_INTERVAL

_LOGGER = logging.getLogger(__name__)

type ShelfHelpConfigEntry = ConfigEntry[ShelfHelpCoordinator]


class ShelfHelpCoordinator(DataUpdateCoordinator[dict[int, dict[str, Any]]]):
    """Polls the shopping list. Data: each zone's list by zone_id (0: "Unassigned")."""

    def __init__(
        self, hass: HomeAssistant, entry: ShelfHelpConfigEntry, client: ShelfHelpClient
    ) -> None:
        super().__init__(
            hass, _LOGGER, config_entry=entry, name=DOMAIN, update_interval=SCAN_INTERVAL
        )
        self.client = client

    async def _async_update_data(self) -> dict[int, dict[str, Any]]:
        try:
            lists = await self.client.get_lists()
        except ShelfHelpAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except ShelfHelpError as err:
            raise UpdateFailed(str(err)) from err
        return {entry["zone_id"]: entry for entry in lists}
