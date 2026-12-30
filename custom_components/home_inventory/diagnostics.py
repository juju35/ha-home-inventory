"""Aggregate diagnostics only."""


async def async_get_config_entry_diagnostics(hass, entry):
    """Do not include names, location paths, identifiers or photos."""
    rows = entry.runtime_data.data["items"]
    return {"records": len(rows), "photos": sum(bool(row.get("photo")) for row in rows.values())}
