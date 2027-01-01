# ha-home-inventory

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-home-inventory/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-home-inventory/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-home-inventory/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-home-inventory/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-home-inventory/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-home-inventory/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-home-inventory)](https://github.com/juju35/ha-home-inventory/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-home-inventory/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/custom_components/home_inventory/brand/icon.png" alt="Home Inventory" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-home-inventory">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Find a cable without opening every box. Browse your rooms, search across the house or scan the label on a box to see its contents. Home Inventory stores your list and photos in Home Assistant.

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-home-inventory&category=integration)

| Card | Type | Use |
|---|---|---|
| Home Inventory | `custom:home-inventory-card` | Browse, search and edit |
| Home Inventory Mini | `custom:home-inventory-mini-card` | Show the total and expand for all controls |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/screenshots/rooms.png" alt="rooms light" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/screenshots/rooms-dark.png" alt="rooms dark" width="420"> |

## Features

### Home Inventory

- Tap **Add** and enter the item, room, cupboard, box and quantity. Use the same names to group items. For an open shelf you can use the shelf name as the box.
- Tap a room, a cupboard and a box to narrow the list. The number at the top right counts the items there. Tap an item to edit it, move it, replace its photo or confirm deletion.
- Search by name or by any part of the location. Clear the search to return to the previous level.
- In a box, select **Label** and **Print**. Allow the print window. Use **Scan** to photograph the label or select its image on desktop. The QR contains an opaque identifier. It is not a public link.
- The last item leaving a box retires that label. Print a new one if you recreate the box.

### Home Inventory Mini

Tap the round expand button at the top right to open the full card. Tap outside it or use the collapse button to return to the compact view.

## Prerequisites

Home Assistant 2025.8.0 or later. An administrator account is required to see or change the shared inventory. No external account or cloud service is needed.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-home-inventory&category=integration)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-home-inventory` — Type: **Integration**
3. Open **Home Inventory** and click **Install**
4. Restart Home Assistant

### Manual

Download `home_inventory.zip` from the [latest release](https://github.com/juju35/ha-home-inventory/releases/latest).
Extract its contents into `config/custom_components/home_inventory/` and restart Home Assistant.
<!-- ha-marketplace:exclude-end -->

## Configuration

Open **Settings → Devices & services → Add integration → Home Inventory** and confirm. Add either card from the dashboard picker. The integration registers the frontend automatically. Refresh your browser after installing.

```yaml
type: custom:home-inventory-card
title: Workshop
illustration_theme: auto
```

```yaml
type: custom:home-inventory-mini-card
```

| Option | Cards | Editor | Default | Effect |
|---|---|---|---|---|
| `title` | Both | Yes | Inventory | Heading only. Does not filter records. |
| `animations` | Both | Yes | `true` | The box of the items shown comes out of the shelf of the header, when its name is one of those drawn there (A1, A2, B1, B2, C1). `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them. |
| `illustration_theme` | Both | Yes | `auto` | Follow the dashboard theme or choose `day` or `night`. |

### Actions and access

Administrators and automations can add an item with the following action. Each call creates a new record.
Avoid putting confidential details in automation traces. No inventory entities, custom public events or repair actions are created.

```yaml
action: home_inventory.add
data:
  name: USB cable
  room: Garage
  cupboard: Shelf 2
  box: B2
  quantity: 3
```

### Diagnostics

Diagnostics include record and photo counts only. Removing the integration deletes the inventory. Keep a Home Assistant backup before removing it.

## Screenshots

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/screenshots/rooms.png" alt="rooms light" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/screenshots/rooms-dark.png" alt="rooms dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/screenshots/search.png" alt="search light" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/screenshots/search-dark.png" alt="search dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/screenshots/box.png" alt="box light" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/screenshots/box-dark.png" alt="box dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/screenshots/mini.png" alt="mini light" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/screenshots/mini-dark.png" alt="mini dark" width="420"> |

### Animations

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/screenshots/box-out.gif" alt="the box of the items shown comes out of the shelf, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-home-inventory/main/screenshots/box-out-dark.gif" alt="the box of the items shown comes out of the shelf, dark" width="380"> |

## How it works

The integration saves up to 1,000 records in a private local store, and their photos in a second one. Cards subscribe to the list and request a photo only when opening an item. If another administrator changes the list during an edit, reopen the item before saving.

Names are limited to 80 characters and quantities to 1–9,999. Choose a JPEG, PNG or WebP up to 8 MiB. The browser resizes photos to 360 pixels on the longest side and encodes them as JPEG. Encoded photos are limited to 100,000 characters each and 10 million combined. QR generation and decoding run locally with [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) and [jsQR](https://github.com/cozmo/jsQR).

To debug:

```yaml
logger:
  logs:
    custom_components.home_inventory: debug
```

## Development

The integration lives in `custom_components/home_inventory/`. Edit the card modules under
`src/home-inventory-card/`. The build assembles them into the integration's generated frontend directory.
Use the Python version and Core constraints from [Validate](https://github.com/juju35/ha-home-inventory/blob/main/.github/workflows/validate.yml)
for each test environment. Install Playwright and its Chromium browser for the screenshot checks.

```bash
npm ci
npx playwright install chromium
npm test
node scripts/split-frontend.mjs --check
python -m pytest
python scripts/screenshots.py
python scripts/check_screenshots.py
pre-commit install
pre-commit run --all-files
```

The [Screenshots workflow](https://github.com/juju35/ha-home-inventory/actions/workflows/screenshots.yml)
renders both themes with mock data. Its bot commits updated captures to the PR branch.

### Releasing

1. Set the same version in `custom_components/home_inventory/manifest.json`, `VERSION` in
   `custom_components/home_inventory/const.py` and `HOME_INVENTORY_CARD_VERSION` in
   `src/home-inventory-card/card-picker.js`.
2. Document the version and date in the [changelog](https://github.com/juju35/ha-home-inventory/blob/main/CHANGELOG.md).
3. After the checks pass and the PR is merged, the owner manually runs the
   [Release workflow](https://github.com/juju35/ha-home-inventory/actions/workflows/release.yml) on `main`.
   It builds the translated zip, creates the tag and publishes the release.

## Translations

The integration and the card follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |


Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-home-inventory/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
