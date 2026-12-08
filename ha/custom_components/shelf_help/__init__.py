"""Shelf-help's shopping list as Home Assistant to-do lists, one per zone.

Installed and updated by the Shelf-help add-on (addon/run.sh copies it into
custom_components). Shelf-help stays the only copy: HA reads it and sends changes back.
"""

from homeassistant.const import CONF_TOKEN, CONF_URL, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import ShelfHelpClient
from .coordinator import ShelfHelpConfigEntry, ShelfHelpCoordinator

PLATFORMS = [Platform.TODO]


async def async_setup_entry(hass: HomeAssistant, entry: ShelfHelpConfigEntry) -> bool:
    client = ShelfHelpClient(
        async_get_clientsession(hass), entry.data[CONF_URL], entry.data[CONF_TOKEN]
    )
    coordinator = ShelfHelpCoordinator(hass, entry, client)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ShelfHelpConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
