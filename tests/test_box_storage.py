"""Regression tests for box labels and atomic storage."""

import asyncio
from unittest.mock import patch

import pytest

from custom_components.home_inventory import coordinator
from custom_components.home_inventory.const import ALBUM, DOMAIN

ITEM = {"name": "Drill", "room": "Garage", "cupboard": "Shelf", "box": "B1", "quantity": 1}


@pytest.fixture
async def inventory(hass):
    """Use a real config entry and unload its listeners after each test."""
    flow = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    result = await hass.config_entries.flow.async_configure(flow["flow_id"], {})
    await hass.async_block_till_done()
    entry = result["result"]
    yield entry.runtime_data
    if hass.config_entries.async_get_entry(entry.entry_id):
        await hass.config_entries.async_unload(entry.entry_id)


@pytest.mark.parametrize("level", ["room", "cupboard", "box"])
async def test_move_between_boxes(inventory, level):
    """A move inherits the destination label without changing the source label."""
    await inventory.write({**ITEM, "photo": "/9j/"})
    await inventory.write({**ITEM, "name": "Bits", "room": "GARAGE"})
    destination = {**ITEM, level: "Second"}
    await inventory.write(destination)
    drill, bits, other = inventory.summary()["items"]
    assert drill["label"] == bits["label"] != other["label"]
    await inventory.write(destination, key=drill["key"], revision=3)
    await inventory.load()
    moved, remaining, target = inventory.summary()["items"]
    assert remaining == bits
    assert moved["label"] == target["label"] == other["label"]
    assert moved["photo"] is True
    assert inventory.data["items"][drill["key"]]["photo"] == "/9j/"


async def test_simultaneous_edits(inventory):
    """Only one editor can commit against a particular revision."""
    results = await asyncio.gather(
        inventory.write(ITEM, revision=0),
        inventory.write({**ITEM, "quantity": 2}, revision=0),
        return_exceptions=True,
    )
    assert results.count(None) == 1
    assert any(isinstance(error, ValueError) and str(error) == "stale" for error in results)
    await inventory.load()
    assert inventory.summary()["revision"] == 1
    assert len(inventory.summary()["items"]) == 1


async def test_failed_delete(inventory):
    """Keep the original record and allow a retry after a failed save."""
    await inventory.write(ITEM)
    before = inventory.summary()
    key = before["items"][0]["key"]
    with (
        patch.object(inventory.store, "async_save", side_effect=OSError("disk full")),
        pytest.raises(OSError, match="disk full"),
    ):
        await inventory.write(None, key=key, revision=1)
    assert inventory.summary() == before
    await inventory.write(None, key=key, revision=1)
    await inventory.load()
    assert inventory.summary() == {"revision": 2, "items": []}


async def test_storage_limits(inventory, monkeypatch):
    """Enforce aggregate quotas and release space when a photo is removed."""
    monkeypatch.setattr(coordinator, "MAX_ITEMS", 2)
    monkeypatch.setattr(coordinator, "MAX_ALBUM", 4)
    picture = {**ITEM, "photo": "/9j/"}
    await inventory.write(picture)
    first = inventory.summary()["items"][0]
    with pytest.raises(ValueError, match="limit"):
        await inventory.write(picture)
    await inventory.write({**ITEM, "photo": ""}, key=first["key"], revision=1)
    await inventory.write(picture)
    with pytest.raises(ValueError, match="limit"):
        await inventory.write(ITEM)
    await inventory.load()
    assert inventory.summary()["revision"] == 3
    assert [row["photo"] for row in inventory.summary()["items"]] == [False, True]


async def test_photos_apart(inventory, hass_storage):
    """Photos have their own file, written only when one of them changes."""
    await inventory.write({**ITEM, "photo": "/9j/"})
    key = inventory.summary()["items"][0]["key"]
    assert "photo" not in hass_storage[DOMAIN]["data"]["items"][key]
    assert hass_storage[ALBUM]["data"] == {key: "/9j/"}
    with patch.object(inventory.album, "async_save", side_effect=OSError) as album:
        await inventory.write({**ITEM, "quantity": 5}, key=key, revision=1)
        album.assert_not_called()
    await inventory.load()
    assert inventory.summary()["items"][0]["photo"] is True
    await inventory.write({**ITEM, "photo": ""}, key=key, revision=2)
    assert hass_storage[ALBUM]["data"] == {}
    await inventory.load()
    assert inventory.summary()["items"][0]["photo"] is False


async def test_photos_of_an_earlier_version(inventory, hass_storage):
    """Photos saved in the list are read, and move at the next change."""
    await inventory.write(ITEM)
    key = inventory.summary()["items"][0]["key"]
    with patch.object(
        inventory.store,
        "async_load",
        return_value={"revision": 1, "items": {key: {**inventory.data["items"][key], "photo": "/9j/"}}},
    ):
        await inventory.load()
    assert inventory.summary()["items"][0]["photo"] is True
    await inventory.write({**ITEM, "name": "Bits"}, revision=1)
    assert hass_storage[ALBUM]["data"] == {key: "/9j/"}
    assert not any("photo" in row for row in hass_storage[DOMAIN]["data"]["items"].values())
    await inventory.load()
    assert [row["photo"] for row in inventory.summary()["items"]] == [True, False]


async def test_removal(hass, inventory, hass_storage):
    """Removing the integration removes both files."""
    await inventory.write({**ITEM, "photo": "/9j/"})
    await hass.config_entries.async_remove(inventory.config_entry.entry_id)
    assert DOMAIN not in hass_storage
    assert ALBUM not in hass_storage
