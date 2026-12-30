# Home Inventory

Read the root CLAUDE.md. Keep the domain home_inventory, one config entry and a private Store.
Validate inputs at the boundary. All modifications go through Inventory.write under its lock.
Never include labels, photos or names in diagnostics or public state. Authorize every command.
Test unload, reload, stale edits, non-admin requests and storage failures on both supported test environments.
Never serve the Store as a static resource. Only generated frontend files belong under frontend/.
