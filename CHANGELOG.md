# Changelog

## 1.1.0 - 2027-01-01

### Features
- **The header moves**: the box of the items shown comes out of the shelf of the header, when its name is one of those drawn there (A1, A2, B1, B2, C1).
- **`animations: false`**: stops everything that moves in one card, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. The reduced motion setting of the system stops it everywhere.

## 1.0.3 - 2027-01-01

### Fixes
- **Integration icon**: a box with a QR code badge, in the common style of the integrations.

## 1.0.2 - 2026-12-31

### Fixes
- Opening a room, a cupboard or a box starts at the top of its list.
- The number in the header counts what is in the place shown, not in the whole house.
- **After a restart** of Home Assistant or a reload of the integration, the card finds the inventory again by itself, and keeps the list on screen meanwhile.
- The error of a label that cannot be made stays readable.
- With `illustration_theme: night` on a light dashboard (or `day` on a dark one), only the header changes colours.
- **Keyboard**: the focus stays in the card after each button.

### Performance
- **Large inventories**: the card writes 60 rows at first, and the next ones as you scroll. The search field answers at once.
- Photos are saved in a file of their own: changing a name or a quantity no longer writes them all again. Yours move there with your next change.
- The QR code tools are half as heavy, and the card's files are compressed.

## 1.0.1 - 2026-12-30

### Fixes
- **Card**: it is shown in your language on a page that has already loaded more than 250 files instead of staying in English

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster.

## 1.0.0 - 2026-12-30

### Features

- Browse household belongings by room, cupboard and box in the full or mini card.
- Search names and storage locations, add photos and print QR labels for boxes.
- Save the inventory locally and keep open cards in sync across dashboards.
