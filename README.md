<p align="center">
  <img src="logo.png" width="160" alt="Roborock Vacuum Card">
</p>

# Roborock Vacuum Card

[English](README.md) | [Español](README.es.md)

> **Renamed in v1.1.0:** this repository was `acortesm/ha-cards` and the card was `custom:roborock-cleaning-card` (file `ha-cards.js`). The old card type still works. If you installed the card before the rename, see [Upgrading from ha-cards](#upgrading-from-ha-cards-v10x).

A Lovelace card for Home Assistant to clean **Roborock rooms picked from your Home Assistant Areas**, with a confirmation before the robot starts. It uses only the **official Roborock integration**. No custom integration, no extra dependencies.

![Card in English](images/card-en.png)

## Features

- Room tiles built from the Areas mapped in the Roborock integration ("Map vacuum segments to areas"). Each tile shows the Area name and the icon you set. Pick one or more rooms.
- **Power** and **water** buttons with level icons (bars and a filling drop). Both sections fold away and show the current value in the title, for example `Power: Balanced`.
- The cleaning mode comes from power and water: power on and water off is vacuum only, both on is vacuum and mop, power off and water on is mop only. If both are off, the Clean button is disabled.
- **Per-room presets**: each room can have its own power, water and passes (1x, 2x, 3x). Presets are saved in your Home Assistant user data. Rooms with different presets run in batches, one after another. With the optional script below, the batches run in Home Assistant itself: they keep going with the phone locked or the page closed.
- Confirmation dialog before cleaning ("Clean Kitchen and Living room?").
- Pause/resume, stop and return-to-dock as icon buttons.
- Map from the official map image entity, at the bottom of the card.
- Mop route and passes under "More settings".

![Per-room presets](images/card-per-room-en.png)

![Light theme](images/card-en-light.png)

- English and Spanish.

## Requirements

- Home Assistant with the official [Roborock integration](https://www.home-assistant.io/integrations/roborock/) and a vacuum that supports `vacuum.clean_area`.
- Areas assigned to the vacuum segments: open the vacuum entity settings and use **Map vacuum segments to areas**.

## Installation

### HACS (recommended)

1. In Home Assistant open **HACS** (its store is called **Marketplace**).
2. Open the three dots menu (top right) > **Custom repositories** (in some HACS versions the entry is called **Add from a GitHub link**).
3. Repository: `https://github.com/acortesm/ha-roborock-vacuum-card`. Type (category): **Dashboard**. Click **Add**.
4. Search for **Roborock Vacuum Card** in the HACS **Marketplace** (the HACS store) and click **Download**.
5. Reload the browser (Ctrl+F5). HACS adds the dashboard resource for you. If it does not, add it by hand (see below).

When a new release is published (a new tag such as v1.1.0), HACS detects it and Home Assistant shows it under **Settings > Updates**. Press **Update**, then reload the browser (Ctrl+F5).

### Manual

1. Download `roborock-vacuum-card.js` from the [latest release](https://github.com/acortesm/ha-roborock-vacuum-card/releases/latest) (it is inside the `dist/` folder of the tag).
2. Copy it to `/config/www/roborock-vacuum-card.js`.
3. **Settings > Dashboards > three dots > Resources** (turn on Advanced mode in your profile if you do not see it). Add the URL `/local/roborock-vacuum-card.js` as a **JavaScript module**.
4. Reload the browser (Ctrl+F5).

### Upgrading from ha-cards (v1.0.x)

The repository and the card were renamed in v1.1.0 (`ha-cards` to `ha-roborock-vacuum-card`, `roborock-cleaning-card` to `roborock-vacuum-card`). Nothing else changed.

1. Update from **Settings > Updates** as usual. If HACS does not offer the update or shows the repository as unavailable: **HACS > three dots > Custom repositories**, remove `acortesm/ha-cards`, add `https://github.com/acortesm/ha-roborock-vacuum-card` (type **Dashboard**) and update.
2. Reload the browser (Ctrl+F5). HACS updates the dashboard resource to `/hacsfiles/ha-roborock-vacuum-card/roborock-vacuum-card.js` by itself; if you added the resource by hand, change its URL.
3. Cards with `type: custom:roborock-vacuum-card` keep working. Rename the type to `custom:roborock-vacuum-card` next time you edit the dashboard.
4. The optional script `script.roborock_cleaning_card` keeps its name; nothing to change there.

## Match Home Assistant Areas to your Roborock rooms

The card shows one tile per Home Assistant **Area** that is linked to a room of your robot. For the rooms to match the ones in the Roborock app, do this once:

1. **Check the room names in the Roborock app** (the rooms of your map, for example Living room, Kitchen, Bedroom).
2. **Create one Area per room** in Home Assistant: **Settings > Areas, labels & zones > Create area**. Use the same names as in the Roborock app so you can tell them apart. You can also pick an icon for each Area; the card shows it on the tile.
3. **Link each room to its Area**: **Settings > Devices & services > Roborock**, open your vacuum, click the vacuum entity, then the gear icon (Settings) and **Map vacuum segments to areas**. For every room that the Roborock app has on the map, choose the Area with the same name.
4. Save. Rooms without an Area do not appear in the card, and every room needs its own Area.
5. Reload the card (Ctrl+F5). The tiles now match the rooms in the Roborock app, and the names and icons come from the Areas.

If you rename or redraw rooms in the Roborock app, repeat step 3. The Area name is only a label; the link between the Area and the room is what you set in step 3.

## Usage

Add a card, choose **Manual**, and paste:

```yaml
type: custom:roborock-vacuum-card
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
| `script` | no | auto-detects `script.roborock_cleaning_card` | Script that runs the per-room batches in Home Assistant (see below). |

Example with every option:

```yaml
type: custom:roborock-vacuum-card
entity: vacuum.roborock_xxx
language: en
map_entity: image.roborock_xxx_ground_floor
mop_intensity_entity: select.roborock_xxx_mop_intensity
mop_mode_entity: select.roborock_xxx_mop_mode
script: script.roborock_cleaning_card
```

## Optional: run the batches in Home Assistant (recommended)

When you clean several rooms with different presets, the card runs them in batches (one group of rooms, then the next). Without this script the batches are driven by the browser tab, so locking the phone or closing the page stops the batches that have not started. With this one-time setup, the card hands the batches to Home Assistant and they finish no matter what your phone does.

1. **Settings > Automations & scenes > Scripts > + Add script** (bottom right). In the new script, open the three dots menu (top right) and choose **Edit in YAML**. Delete what is there and paste:

```yaml
alias: Roborock Vacuum Card - batches
icon: mdi:robot-vacuum
mode: single
sequence:
  - repeat:
      count: "{{ batches | length }}"
      sequence:
        - variables:
            b: "{{ batches[repeat.index - 1] }}"
            n: "{{ batches | length }}"
        - if: "{{ (b.fan | default('')) != '' }}"
          then:
            - service: vacuum.set_fan_speed
              target:
                entity_id: "{{ vacuum }}"
              data:
                fan_speed: "{{ b.fan }}"
              continue_on_error: true
        - if: "{{ (water_select | default('')) != '' and (b.water | default('')) != '' }}"
          then:
            - service: select.select_option
              target:
                entity_id: "{{ water_select }}"
              data:
                option: "{{ b.water }}"
              continue_on_error: true
        - delay: "00:00:02"
        - if: "{{ (b.segments | default([])) | count > 0 }}"
          then:
            - service: vacuum.send_command
              target:
                entity_id: "{{ vacuum }}"
              data:
                command: app_segment_clean
                params:
                  - segments: "{{ b.segments }}"
                    repeat: "{{ (b.passes | default(1)) | int(1) }}"
          else:
            - service: vacuum.clean_area
              target:
                entity_id: "{{ vacuum }}"
              data:
                cleaning_area_id: "{{ b.areas | default([]) }}"
        - wait_template: "{{ states(vacuum) in ['cleaning', 'returning', 'paused', 'error'] }}"
          timeout: "00:05:00"
          continue_on_timeout: true
        - if: "{{ states(vacuum) not in ['cleaning', 'returning', 'paused', 'error'] }}"
          then:
            - service: persistent_notification.create
              data:
                notification_id: roborock_card_progress
                title: Roborock Vacuum Card
                message: >-
                  Batch {{ repeat.index }}/{{ n }} ({{ b.names | default([]) | join(', ') }}):
                  the robot did not start cleaning. Stopped; the next batches were not sent.
            - stop: Robot did not start cleaning
              error: true
        - service: persistent_notification.create
          data:
            notification_id: roborock_card_progress
            title: Roborock Vacuum Card
            message: >-
              Batch {{ repeat.index }}/{{ n }} started: {{ b.names | default([]) | join(', ') }}
        - if: "{{ repeat.index < n }}"
          then:
            - repeat:
                while:
                  - condition: template
                    value_template: >-
                      {% set st = states(vacuum) %}
                      {% set secs = (as_timestamp(now()) - as_timestamp(states[vacuum].last_changed)) if states[vacuum] is not none else 0 %}
                      {{ not (st == 'error' or (st in ['docked', 'idle'] and secs >= 120)) and repeat.index <= 1440 }}
                sequence:
                  - delay: "00:00:10"
            - if: >-
                {% set st = states(vacuum) %}
                {% set secs = (as_timestamp(now()) - as_timestamp(states[vacuum].last_changed)) if states[vacuum] is not none else 0 %}
                {{ not (st in ['docked', 'idle'] and secs >= 120) }}
              then:
                - service: persistent_notification.create
                  data:
                    notification_id: roborock_card_progress
                    title: Roborock Vacuum Card
                    message: >-
                      Batch {{ repeat.index }}/{{ n }} ({{ b.names | default([]) | join(', ') }}):
                      I could not confirm that it finished (the robot reported an error or took more than 4 hours). Stopped; the next batches were not sent.
                - stop: Batch did not finish
                  error: true
            - service: persistent_notification.create
              data:
                notification_id: roborock_card_progress
                title: Roborock Vacuum Card
                message: >-
                  Batch {{ repeat.index }}/{{ n }} finished. Starting the next one.
          else:
            - service: persistent_notification.create
              data:
                notification_id: roborock_card_progress
                title: Roborock Vacuum Card
                message: Last batch started. Sent all {{ n }} batches.
```

2. Save. Open the script's settings (gear icon) and set its **entity ID** to `script.roborock_cleaning_card`. The card detects it by that name. If you prefer another entity ID, add `script: script.your_name` to the card configuration.
3. Reload the card (Ctrl+F5). Done: the card now sends all batches to this script in one call, and they keep running with the phone locked or the page closed. The Stop and Return-to-dock buttons also stop the script.

The script does exactly what the card did in the browser: for each batch it sets power and water, starts the rooms, waits until the robot reports `cleaning` and then `docked` (or `idle`) for 2 minutes (checked by polling), and starts the next batch. If the robot does not start, the queue stops and Home Assistant shows the script as failed.

## How cleaning works

- **All rooms**: with no room picked, the clean button cleans the whole house using the global power and water from Settings (and the passes from the x1/x2/x3 pill).
- **Per room**: when you pick one or more rooms, each one shows in Settings with its own power, water and passes (they start from the global values and are saved).
- Cleaning always asks for confirmation.

## What's new in v1.1.0

- The repository, the card file and the card type were renamed to `ha-roborock-vacuum-card` / `roborock-vacuum-card.js` / `custom:roborock-vacuum-card`. The old type `custom:roborock-cleaning-card` still works. See [Upgrading from ha-cards](#upgrading-from-ha-cards-v10x).
- No functional changes since v1.0.4.

## What's new in v1.0.4

- Per-room batches can run in Home Assistant instead of the browser: with the optional script above, they keep going with the phone locked or the page closed.
- The confirmation dialog warns when batches still run from the browser (script not set up) and says to keep the app open and the phone unlocked.
- Stop and Return to dock also stop a running batch script.

## What's new in v1.0.3

- Custom icon in the card header.
- The "Same for all / Per room" toggle is gone: the mode follows whether any room is picked.

## How it works

- **Cleaning**: the Clean button calls `vacuum.clean_area` with the selected Areas. With 2x or 3x passes it calls `vacuum.send_command` with `app_segment_clean` and the segment IDs read from the Areas mapping (the official action does not support passes).
- **Power and water** are robot-wide settings, not per cleaning. The card sets them when you press an option, or right before each batch in per-room mode. They keep the last values after cleaning.
- **Off** means the option named `off` in the vacuum fan speed list and in the water select.
- **Per-room batches**: the card groups rooms with the same power, water and passes. With the optional `script.roborock_cleaning_card`, the card sends all batches to that script in one call and Home Assistant runs them: for each batch it sets power and water, starts cleaning, waits until the robot reports `cleaning` and then `docked` (or `idle`) for 2 minutes (checked by polling), and starts the next batch. Without the script, the card does the same from the browser tab.

## Limitations

- Without the optional script, batches are driven by the browser tab. If you close or reload the page, or your phone suspends the app, the batches that have not started will not run. The batch in progress finishes. The confirmation dialog warns you in that case. With the script, batches run in Home Assistant and do not depend on the browser.
- The end of a batch is detected when the vacuum state changes from `cleaning` to `docked` (in the script: `docked` or `idle` for 2 minutes). If your robot ends in another state, the queue stops and the card or Home Assistant says so. If your dock washes the mop mid-cleaning and that pause shows as `docked` for more than 2 minutes, the next batch may start early.
- The robot returns to the dock between batches.
- Presets are stored with `frontend/set_user_data` (per Home Assistant user, shared across your devices), with a copy in the browser's local storage.
- 2x and 3x passes rely on `app_segment_clean` and on the segment IDs from the Areas mapping. If the IDs cannot be read, the card cleans one pass and says so. This command is not a documented Home Assistant action and may behave differently across firmware versions.
- The map shows what the official integration draws. This card does not draw anything on it.
- Tested with a simulated Home Assistant, not with every Roborock model. Please open an issue with your model and what you see.

## Troubleshooting

- **The card does not load**: check the resource URL and reload with Ctrl+F5. Open the browser console and look for `ROBOROCK-VACUUM-CARD`.
- **No room tiles**: map the vacuum segments to Areas in the entity settings.
- **Water or route missing**: set `mop_intensity_entity` and `mop_mode_entity`.
- **Wrong map**: set `map_entity`.

## Contributing

Issues and pull requests are welcome. To add a language, add a block of translations to the `EN`-style dictionary at the top of `dist/roborock-vacuum-card.js` and a case in `_lang()`.

## License

MIT. See [LICENSE](LICENSE). This project is not affiliated with Roborock.
