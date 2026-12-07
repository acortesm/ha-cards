# Changelog

## 1.1.0

- Renamed: the repository is now `acortesm/ha-roborock-vacuum-card`, the card file is `roborock-vacuum-card.js` and the card type is `custom:roborock-vacuum-card` (before: `acortesm/ha-cards`, `ha-cards.js`, `custom:roborock-cleaning-card`). The old card type still works; see the README for the upgrade steps.
- No functional changes since 1.0.4.

## 1.0.4

- Per-room batches can run in Home Assistant instead of the browser: with the optional script `script.roborock_cleaning_card` (or the `script` option), the card hands all batches to that script in one call and they keep running with the phone locked or the page closed. Without the script, the old browser-driven batches remain and the confirmation dialog warns to keep the app open and the phone unlocked.
- The card shows "Batches running in Home Assistant" while the script is running.
- Stop and Return to dock also stop a running batch script.

## 1.0.0

- First public release.
- Room tiles built from your Home Assistant Areas (name and icon), multi-select.
- Power and water with level icons, collapsible, current value in the title.
- Mode derived from power and water (vacuum, mop, or both).
- Per-room presets (power, water, passes), saved in Home Assistant user data.
- Rooms with different presets run in batches, one after another.
- Confirmation dialog, pause/stop/dock icon buttons, map from the official map image entity.
- English and Spanish, selectable with the `language` option (default: Home Assistant language).
