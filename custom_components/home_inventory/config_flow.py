"""Set up a single local inventory."""

import voluptuous as vol
from homeassistant import config_entries

from .const import DOMAIN


class ConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Confirm creation of the household inventory."""

    async def async_step_user(self, user_input=None):
        """One inventory per installation."""
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        if user_input is not None:
            return self.async_create_entry(title="Home Inventory", data={})
        return self.async_show_form(step_id="user", data_schema=vol.Schema({}))
