"""Home Inventory, local storage with an administrator-only card."""

from pathlib import Path

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.storage import Store

from .access import require_admin
from .const import ALBUM, DOMAIN, VERSION
from .coordinator import FIELDS, PHOTO, TOKEN, Inventory

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
ROOT = "/home_inventory_static"


async def async_setup(hass: HomeAssistant, config):
    """Register routes once, independent of entry reloads."""
    await hass.http.async_register_static_paths([StaticPathConfig(ROOT, str(Path(__file__).parent / "frontend"), True)])
    add_extra_js_url(hass, f"{ROOT}/home-inventory-card.js?v={VERSION}")
    for command in (watch, change, picture):
        websocket_api.async_register_command(hass, command)
    return True


async def async_setup_entry(hass, entry):
    """Restore the inventory."""
    inventory = Inventory(hass, entry)
    await inventory.load()
    entry.runtime_data = inventory
    hass.data[DOMAIN] = inventory

    async def add(call: ServiceCall):
        await require_admin(hass, call.context)
        try:
            await inventory.write(dict(call.data))
        except ValueError as err:
            raise ServiceValidationError("Inventory limit reached") from err

    hass.services.async_register(DOMAIN, "add", add, schema=vol.Schema(FIELDS))
    return True


async def async_unload_entry(hass, entry):
    """Stop accepting updates until setup completes again."""
    hass.services.async_remove(DOMAIN, "add")
    hass.data.pop(DOMAIN, None)
    entry.runtime_data.async_set_updated_data({"revision": -1, "items": {}})
    return True


async def async_remove_entry(hass, entry):
    """Remove local data only on explicit removal."""
    for key in (DOMAIN, ALBUM):
        await Store(hass, 1, key).async_remove()


@websocket_api.websocket_command({vol.Required("type"): DOMAIN + "/watch"})
@websocket_api.require_admin
@websocket_api.async_response
async def watch(hass, connection, msg):
    """Subscribe to metadata changes."""
    inventory = hass.data.get(DOMAIN)
    if inventory is None:
        connection.send_error(msg["id"], "offline", "Offline")
        return

    def send():
        connection.send_message(websocket_api.event_message(msg["id"], inventory.summary()))

    connection.subscriptions[msg["id"]] = inventory.async_add_listener(send)
    connection.send_result(msg["id"])
    send()


@websocket_api.websocket_command({vol.Required("type"): DOMAIN + "/photo", vol.Required("key"): TOKEN})
@websocket_api.require_admin
@websocket_api.async_response
async def picture(hass, connection, msg):
    """Read an individual photograph without a public URL."""
    inventory = hass.data.get(DOMAIN)
    row = inventory.data["items"].get(msg["key"], {}) if inventory else {}
    connection.send_result(msg["id"], row.get("photo", ""))


@websocket_api.websocket_command(
    {
        vol.Required("type"): DOMAIN + "/change",
        vol.Required("revision"): vol.All(int, vol.Range(min=0)),
        vol.Optional("key"): TOKEN,
        vol.Optional("fields"): vol.Schema({**FIELDS, vol.Optional("photo"): PHOTO}),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def change(hass, connection, msg):
    """Save an item or remove it by key."""
    inventory = hass.data.get(DOMAIN)
    if not inventory or ("fields" not in msg and "key" not in msg):
        connection.send_error(msg["id"], "invalid", "Invalid request")
        return
    try:
        await inventory.write(msg.get("fields"), key=msg.get("key"), revision=msg["revision"])
    except (ValueError, OSError) as err:
        connection.send_error(msg["id"], "stale" if str(err) == "stale" else "failed", "Update failed")
        return
    connection.send_result(msg["id"])
