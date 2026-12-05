# Roborock Cleaning Card

[English](README.md) | [Español](README.es.md)

A Lovelace card for Home Assistant to clean **Roborock rooms picked from your Home Assistant Areas**, with a confirmation before the robot starts. It uses only the **official Roborock integration**. No custom integration, no extra dependencies.

![Card in English](images/card-en.png)

## Features

- Room tiles built from the Areas mapped in the Roborock integration ("Map vacuum segments to areas"). Each tile shows the Area name and the icon you set. Pick one or more rooms.
- **Power** and **water** buttons with level icons (bars and a filling drop). Both sections fold away and show the current value in the title, for example `Power: Balanced`.
- The cleaning mode comes from power and water: power on and water off is vacuum only, both on is vacuum and mop, power off and water on is mop only. If both are off, the Clean button is disabled.
- **Per-room presets**: each room can have its own power, water and passes (1x, 2x, 3x). Presets are saved in your Home Assistant user data. Rooms with different presets run in batches, one after another.
- Confirmation dialog before cleaning ("Clean Kitchen and Living room?").
- Pause/resume, stop and return-to-dock as icon buttons.
- Map from the official map image entity, at the bottom of the card.
- Mop route and passes under "More settings".

![Per-room presets](images/card-per-room-en.png)

- English and Spanish.

## Requirements

- Home Assistant with the official [Roborock integration](https://www.home-assistant.io/integrations/roborock/) and a vacuum that supports `vacuum.clean_area`.
- Areas assigned to the vacuum segments: open the vacuum entity settings and use **Map vacuum segments to areas**.

## Installation

### HACS (recommended)

1. In Home Assistant open **HACS**.
2. Three dots (top right) > **Custom repositories**.
3. Repository: `https://github.com/acortesm/roborock-cleaning-card`. Type: **Dashboard**. Click **Add**.
4. Search for **Roborock Cleaning Card** in HACS and click **Download**.
5. Reload the browser (Ctrl+F5). HACS adds the dashboard resource for you. If it does not, add it by hand (see below).

Updates then show up in HACS whenever you publish a new release.

### Manual

1. Download `roborock-cleaning-card.js` from the [latest release](https://github.com/acortesm/roborock-cleaning-card/releases/latest).
2. Copy it to `/config/www/roborock-cleaning-card.js`.
3. **Settings > Dashboards > three dots > Resources** (turn on Advanced mode in your profile if you do not see it). Add the URL `/local/roborock-cleaning-card.js` as a **JavaScript module**.
4. Reload the browser (Ctrl+F5).

## Usage

Add a card, choose **Manual**, and paste:

```yaml
type: custom:roborock-cleaning-card
entity: vacuum.roborock_xxx
```

Replace the entity with your vacuum. When you add the card from the card picker, it pre-fills the first `vacuum.*` entity it finds.

### Options

| Option | Required | Default | Description |
| --- | --- | --- | --- |
| `entity` | yes | | The vacuum entity. |
| `language` | no | `auto` | `auto` (Home Assistant language), `en` or `es`. |
| `map_entity` | no | first `image.<vacuum>_*` | The map image entity. Set it if you have several maps. |
| `mop_intensity_entity` | no | `select.<vacuum>_mop_intensity` | Select entity for water level. |
| `mop_mode_entity` | no | `select.<vacuum>_mop_mode` | Select entity for mop route. |

Example with every option:

```yaml
type: custom:roborock-cleaning-card
entity: vacuum.roborock_xxx
language: en
map_entity: image.roborock_xxx_ground_floor
mop_intensity_entity: select.roborock_xxx_mop_intensity
mop_mode_entity: select.roborock_xxx_mop_mode
```

## How it works

- **Cleaning**: the Clean button calls `vacuum.clean_area` with the selected Areas. With 2x or 3x passes it calls `vacuum.send_command` with `app_segment_clean` and the segment IDs read from the Areas mapping (the official action does not support passes).
- **Power and water** are robot-wide settings, not per cleaning. The card sets them when you press an option, or right before each batch in per-room mode. They keep the last values after cleaning.
- **Off** means the option named `off` in the vacuum fan speed list and in the water select.
- **Per-room batches**: the card groups rooms with the same power, water and passes. For each batch it sets power and water, starts cleaning, waits until the robot reports `cleaning` and then `docked`, and starts the next batch.

## Limitations

- Batches are driven by the browser tab. If you close or reload the page, or your phone suspends the app, the batches that have not started will not run. The batch in progress finishes.
- The end of a batch is detected when the vacuum state changes from `cleaning` to `docked`. If your robot ends in another state, the queue stops and the card says so.
- The robot returns to the dock between batches.
- Presets are stored with `frontend/set_user_data` (per Home Assistant user, shared across your devices), with a copy in the browser's local storage.
- 2x and 3x passes rely on `app_segment_clean` and on the segment IDs from the Areas mapping. If the IDs cannot be read, the card cleans one pass and says so. This command is not a documented Home Assistant action and may behave differently across firmware versions.
- The map shows what the official integration draws. This card does not draw anything on it.
- Tested with a simulated Home Assistant, not with every Roborock model. Please open an issue with your model and what you see.

## Troubleshooting

- **The card does not load**: check the resource URL and reload with Ctrl+F5. Open the browser console and look for `ROBOROCK-CLEANING-CARD`.
- **No room tiles**: map the vacuum segments to Areas in the entity settings.
- **Water or route missing**: set `mop_intensity_entity` and `mop_mode_entity`.
- **Wrong map**: set `map_entity`.

## Contributing

Issues and pull requests are welcome. To add a language, add a block of translations to the `EN`-style dictionary at the top of `dist/roborock-cleaning-card.js` and a case in `_lang()`.

## License

MIT. See [LICENSE](LICENSE). This project is not affiliated with Roborock.
