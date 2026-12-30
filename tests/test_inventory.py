"""Integration boundaries with real HA services and websocket commands."""

import json
from pathlib import Path

import pytest
import voluptuous as vol
from homeassistant.core import Context
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import Unauthorized

from custom_components.home_inventory.const import DOMAIN, VERSION
from custom_components.home_inventory.coordinator import PHOTO
from custom_components.home_inventory.diagnostics import async_get_config_entry_diagnostics

ITEM = {"name": "Cable", "room": "Office", "cupboard": "Desk", "box": "A1", "quantity": 2}


@pytest.fixture
async def entry(hass):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["type"] == FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    await hass.async_block_till_done()
    assert result["type"] == FlowResultType.CREATE_ENTRY
    return result["result"]


async def test_storage(hass, entry, hass_admin_user):
    for ctx in (Context(), Context(user_id=hass_admin_user.id)):
        await hass.services.async_call(DOMAIN, "add", ITEM, blocking=True, context=ctx)
    inventory = entry.runtime_data
    before = inventory.summary()
    a, b = before["items"]
    assert a["label"] == b["label"]
    with pytest.raises(ValueError, match="stale"):
        await inventory.write(None, key=a["key"], revision=0)
    assert await hass.config_entries.async_reload(entry.entry_id)
    assert entry.runtime_data.summary() == before
    info = await async_get_config_entry_diagnostics(hass, entry)
    assert info == {"records": 2, "photos": 0}
    assert (await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"}))[
        "type"
    ] == FlowResultType.ABORT
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert not hass.services.has_service(DOMAIN, "add")


@pytest.mark.parametrize("admin", [True, False])
async def test_access(hass, entry, hass_ws_client, hass_admin_user, hass_read_only_user, admin):
    user = hass_admin_user if admin else hass_read_only_user
    if not admin:
        with pytest.raises(Unauthorized):
            await hass.services.async_call(DOMAIN, "add", ITEM, blocking=True, context=Context(user_id=user.id))
    token = hass.auth.async_create_access_token(await hass.auth.async_create_refresh_token(user, "https://example.com"))
    client = await hass_ws_client(hass, access_token=token)

    async def command(kind, **data):
        await client.send_json_auto_id({"type": DOMAIN + "/" + kind, **data})
        reply = await client.receive_json()
        assert reply["success"] is admin
        return reply.get("result")

    await command("change", revision=0, fields={**ITEM, "photo": "/9j/"})
    await command("watch")
    if admin:
        snapshot = (await client.receive_json())["event"]
        row = snapshot["items"][0]
        assert row["photo"] is True
        key = row["key"]
    else:
        key = "0" * 32
    result = await command("photo", key=key)
    if admin:
        assert result == "/9j/"
        await client.send_json_auto_id({"type": DOMAIN + "/change", "key": key, "revision": 1})
        messages = {message["type"]: message for message in [await client.receive_json() for _ in range(2)]}
        assert messages["result"]["success"]
        assert messages["event"]["event"] == {"revision": 2, "items": []}
    assert not entry.runtime_data.summary()["items"]


def test_limits():
    for value in ("bad", "x" * 100001, "PHN2Zz4="):
        with pytest.raises(vol.Invalid):
            PHOTO(value)


def test_contract():
    root = Path("custom_components/home_inventory")
    assert json.loads((root / "manifest.json").read_text())["version"] == VERSION
    files = list((root / "translations").glob("*.json"))

    def keys(d):
        return {k: keys(v) for k, v in d.items()} if isinstance(d, dict) else None

    assert len(files) == 22
    assert all(keys(json.loads(p.read_text())) == keys(json.loads(files[0].read_text())) for p in files)
    for workflow in ("validate", "release"):
        assert "HOME_INVENTORY_CARD_VERSION" in Path(f".github/workflows/{workflow}.yml").read_text()
