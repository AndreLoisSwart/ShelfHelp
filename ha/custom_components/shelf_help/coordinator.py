import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import ShelfHelpAuthError, ShelfHelpClient, ShelfHelpError, ShelfHelpUnreachableError
from .const import DOMAIN, OUTAGE_GRACE, SCAN_INTERVAL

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
        self._unreachable_since: float | None = None

    async def _async_update_data(self) -> dict[int, dict[str, Any]]:
        try:
            lists = await self.client.get_lists()
        except ShelfHelpAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except ShelfHelpUnreachableError as err:
            now = self.hass.loop.time()
            if self._unreachable_since is None:
                self._unreachable_since = now
            outage = now - self._unreachable_since
            # No data yet means HA is still setting up the integration: let it retry.
            if self.data is None or outage >= OUTAGE_GRACE.total_seconds():
                raise UpdateFailed(str(err)) from err
            _LOGGER.debug("Keeping the last known lists: %s", err)
            return self.data
        except ShelfHelpError as err:
            raise UpdateFailed(str(err)) from err
        self._unreachable_since = None
        return {entry["zone_id"]: entry for entry in lists}
