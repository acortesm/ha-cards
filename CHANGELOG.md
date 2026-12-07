# Changelog

## 1.1.2

- Fixed the batch script published in 1.1.1: it used `for:` inside `wait_template`, which Home Assistant does not accept, so the script could not be saved. The end of a batch is now detected by polling: the robot must stay `docked` or `idle` for 2 minutes, with `last_changed`, and a short `docked` pause during cleaning does not count.
- The script never starts the next batch without proof that the current one started and ended. If the robot does not report `cleaning` within 5 minutes, or reports `error`, or does not finish within 4 hours, the script stops with an error and a Home Assistant notification.
- Validated with the real Home Assistant script schema and simulated runs (normal, start not detected, short dock pause, error). Not tested on a real robot.
- **Paste the updated script** from the README into your script (Edit in YAML).

## 1.1.1

- Batch script: if the robot does not report `cleaning` within 5 minutes (or the state is missed), the queue no longer stops: it waits for the robot to be docked and continues with the next batch. The old script stopped silently after the first batch in that case, which could leave most selected rooms uncleaned.
- Batch script: it now posts a Home Assistant notification (`Batch n/N sent` and `finished`) so you can see where the queue is. If a batch never starts, you can see the last one that did.
- **You must paste the updated script** from the README into your script (Edit in YAML). Updating the card alone is not enough.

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
