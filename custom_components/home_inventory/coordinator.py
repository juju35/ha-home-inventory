"""Serialize updates and publish only committed records."""

import asyncio
import base64
import logging
from uuid import uuid4

import voluptuous as vol
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator

from .const import DOMAIN, MAX_ALBUM, MAX_ITEMS, MAX_PHOTO

TEXT = vol.All(str, str.strip, vol.Length(min=1, max=80))
TOKEN = vol.All(str, vol.Match(r"^[0-9a-f]{32}\Z"))
FIELDS = {vol.Required(k): TEXT for k in ("name", "room", "cupboard", "box")}
FIELDS[vol.Required("quantity")] = vol.All(vol.Coerce(int), vol.Range(min=1, max=9999))


def photo(value):
    """Only accept bounded JPEG data, never a remote URL."""
    if value and not base64.b64decode(value, validate=True).startswith(b"\xff\xd8\xff"):
        raise vol.Invalid("JPEG")
    return value


PHOTO = vol.All(str, vol.Length(max=MAX_PHOTO), photo)


class Inventory(DataUpdateCoordinator):
    """No polling. Changes invalidate stale editors by revision."""

    def __init__(self, hass: HomeAssistant, entry):
        super().__init__(hass, logging.getLogger(__name__), name=DOMAIN, config_entry=entry)
        self.store = Store(hass, 1, DOMAIN, private=True, atomic_writes=True)
        self.lock = asyncio.Lock()

    async def load(self):
        """Read before accepting a write."""
        self.async_set_updated_data(await self.store.async_load() or {"revision": 0, "items": {}})

    def summary(self):
        """Keep images off the list endpoint."""
        return {
            "revision": self.data["revision"],
            "items": [{**row, "photo": bool(row.get("photo"))} for row in self.data["items"].values()],
        }

    async def write(self, fields, *, key=None, revision=None):
        """Create, edit or remove one record. Same location shares one label."""
        async with self.lock:
            if revision is not None and revision != self.data["revision"]:
                raise ValueError("stale")
            rows = self.data["items"].copy()
            if key and key not in rows:
                raise ValueError("missing")
            if fields is None:
                del rows[key]
            else:
                key = key or uuid4().hex
                row = {**rows.get(key, {}), **fields, "key": key}

                def location(item):
                    return tuple(item[k].casefold() for k in ("room", "cupboard", "box"))

                row["label"] = (
                    next((r["label"] for r in rows.values() if location(r) == location(row)), None) or uuid4().hex
                )
                rows[key] = row
            if len(rows) > MAX_ITEMS or sum(len(r.get("photo", "")) for r in rows.values()) > MAX_ALBUM:
                raise ValueError("limit")
            data = {"revision": self.data["revision"] + 1, "items": rows}
            await self.store.async_save(data)
            self.async_set_updated_data(data)
