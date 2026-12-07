<p align="center">
  <img src="logo.png" width="160" alt="Roborock Vacuum Card">
</p>

# Roborock Vacuum Card

[English](README.md) | [Español](README.es.md)

> **Renombrada en v1.1.0:** este repositorio era `acortesm/ha-cards` y la tarjeta era `custom:roborock-cleaning-card` (archivo `ha-cards.js`). El tipo antiguo sigue funcionando. Si instalaste la tarjeta antes del cambio, mira [Actualizar desde ha-cards](#actualizar-desde-ha-cards-v10x).

Tarjeta de Lovelace para Home Assistant que limpia **las habitaciones de tu Roborock elegidas desde las Áreas de Home Assistant**, con confirmación antes de que el robot empiece. Usa solo la **integración oficial de Roborock**. Sin integraciones personalizadas ni dependencias.

![Tarjeta en español](images/card-es.png)

## Características

- Recuadros de habitación a partir de las Áreas mapeadas en la integración de Roborock ("Map vacuum segments to areas"). Cada recuadro muestra el nombre del Área y el icono que le pusiste. Se pueden elegir una o varias habitaciones.
- Botones de **potencia** y **agua** con iconos por nivel (barras y una gota que se llena). Las dos secciones se pliegan y muestran el valor actual en el título, por ejemplo `Potencia: Equilibrado`.
- El modo de limpieza sale de la potencia y el agua: potencia con agua apagada es solo aspirar, las dos encendidas es aspirar y fregar, potencia apagada con agua es solo fregar. Con las dos apagadas el botón Limpiar se desactiva.
- **Presets por habitación**: cada habitación puede tener su potencia, agua y pasadas (1x, 2x, 3x). Los presets se guardan en los datos de usuario de Home Assistant. Las habitaciones con presets distintos se limpian por tandas, una tras otra. Con el script opcional de abajo, las tandas corren en el propio Home Assistant: siguen aunque bloquees el móvil o cierres la página.
- Diálogo de confirmación antes de limpiar ("¿Limpiar Cocina y Salón?").
- Pausa/reanudar, parar y volver a la base como botones de icono.
- Mapa de la entidad de imagen oficial, al final de la tarjeta.
- Ruta de fregado y pasadas en "Más ajustes".
- Inglés y español.

## Requisitos

- Home Assistant con la [integración oficial de Roborock](https://www.home-assistant.io/integrations/roborock/) y un aspirador que admita `vacuum.clean_area`.
- Áreas asignadas a los segmentos del aspirador: abre los ajustes de la entidad del aspirador y usa **Map vacuum segments to areas**.

## Instalación

### HACS (recomendado)

1. En Home Assistant abre **HACS** (su tienda se llama ahora **Marketplace**).
2. Menú de tres puntos (arriba a la derecha) > **Repositorios personalizados** (en algunas versiones de HACS la opción se llama **Añadir desde un enlace de GitHub**).
3. Repositorio: `https://github.com/acortesm/ha-roborock-vacuum-card`. Tipo (categoría): **Panel** (Dashboard). Pulsa **Añadir**.
4. Busca **Roborock Vacuum Card** en el **Marketplace** de HACS (la tienda de HACS) y pulsa **Descargar**.
5. Recarga el navegador (Ctrl+F5). HACS añade el recurso del panel solo. Si no lo hace, añádelo a mano (ver abajo).

Cuando se publica una versión nueva (un tag nuevo, por ejemplo v1.1.0), HACS la detecta y Home Assistant la muestra en **Ajustes > Actualizaciones**. Pulsa **Actualizar** y recarga el navegador (Ctrl+F5).

### Manual

1. Descarga `roborock-vacuum-card.js` de la [última versión](https://github.com/acortesm/ha-roborock-vacuum-card/releases/latest) (está dentro de la carpeta `dist/` del tag).
2. Cópialo a `/config/www/roborock-vacuum-card.js`.
3. **Ajustes > Paneles > tres puntos > Recursos** (activa el Modo avanzado en tu perfil si no sale). Añade la URL `/local/roborock-vacuum-card.js` como **Módulo JavaScript**.
4. Recarga el navegador (Ctrl+F5).

### Actualizar desde ha-cards (v1.0.x)

El repositorio y la tarjeta se renombraron en v1.1.0 (`ha-cards` a `ha-roborock-vacuum-card`, `roborock-cleaning-card` a `roborock-vacuum-card`). No cambia nada más.

1. Actualiza desde **Ajustes > Actualizaciones** como siempre. Si HACS no ofrece la actualización o muestra el repositorio como no disponible: **HACS > tres puntos > Repositorios personalizados**, quita `acortesm/ha-cards`, añade `https://github.com/acortesm/ha-roborock-vacuum-card` (tipo **Panel**) y actualiza.
2. Recarga el navegador (Ctrl+F5). HACS cambia solo el recurso del panel a `/hacsfiles/ha-roborock-vacuum-card/roborock-vacuum-card.js`; si lo añadiste a mano, cambia su URL.
3. Las tarjetas con `type: custom:roborock-vacuum-card` siguen funcionando. Cambia el tipo a `custom:roborock-vacuum-card` la próxima vez que edites el panel.
4. El script opcional `script.roborock_cleaning_card` mantiene su nombre; no hay que tocar nada.

## Asocia las Áreas de Home Assistant a las habitaciones de tu Roborock

La tarjeta muestra un recuadro por cada **Área** de Home Assistant enlazada a una habitación del robot. Para que coincidan con las habitaciones de la app de Roborock, haz esto una vez:

1. **Mira los nombres de las habitaciones en la app de Roborock** (las habitaciones de tu mapa, por ejemplo Salón, Cocina, Dormitorio).
2. **Crea un Área por habitación** en Home Assistant: **Ajustes > Áreas, etiquetas y zonas > Crear área**. Usa los mismos nombres que en la app de Roborock para no confundirte. También puedes elegir un icono para cada Área; la tarjeta lo muestra en el recuadro.
3. **Enlaza cada habitación con su Área**: **Ajustes > Dispositivos y servicios > Roborock**, abre tu aspirador, pulsa la entidad del aspirador, luego la rueda dentada (Ajustes) y **Map vacuum segments to areas**. Para cada habitación que tenga el mapa en la app de Roborock, elige el Área con el mismo nombre.
4. Guarda. Las habitaciones sin Área no salen en la tarjeta, y cada habitación necesita su propia Área.
5. Recarga la tarjeta (Ctrl+F5). Los recuadros ya coinciden con las habitaciones de la app de Roborock, y los nombres e iconos salen de las Áreas.

Si renombras o redibujas habitaciones en la app de Roborock, repite el paso 3. El nombre del Área es solo una etiqueta; lo que une el Área con la habitación es lo que eliges en el paso 3.

## Uso

Añade una tarjeta, elige **Manual** y pega:

```yaml
type: custom:roborock-vacuum-card
entity: vacuum.roborock_xxx
```

Cambia la entidad por la de tu aspirador. Si añades la tarjeta desde el selector de tarjetas, rellena la primera entidad `vacuum.*` que encuentra.

### Opciones

| Opción | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- |
| `entity` | sí | | La entidad del aspirador. |
| `language` | no | `auto` | `auto` (idioma de Home Assistant), `en` o `es`. |
| `map_entity` | no | primera `image.<aspirador>_*` | La entidad de imagen del mapa. Indícala si tienes varios mapas. |
| `mop_intensity_entity` | no | `select.<aspirador>_mop_intensity` | Entidad select del nivel de agua. |
| `mop_mode_entity` | no | `select.<aspirador>_mop_mode` | Entidad select de la ruta de fregado. |
| `script` | no | detecta `script.roborock_cleaning_card` | Script que ejecuta las tandas por habitación en Home Assistant (ver abajo). |

Ejemplo con todas las opciones:

```yaml
type: custom:roborock-vacuum-card
entity: vacuum.roborock_xxx
language: es
map_entity: image.roborock_xxx_planta_baja
mop_intensity_entity: select.roborock_xxx_mop_intensity
mop_mode_entity: select.roborock_xxx_mop_mode
script: script.roborock_cleaning_card
```

## Opcional: las tandas corren en Home Assistant (recomendado)

Cuando limpias varias habitaciones con presets distintos, la tarjeta las ejecuta por tandas (un grupo de habitaciones y luego el siguiente). Sin este script, las tandas las controla la pestaña del navegador, así que bloquear el móvil o cerrar la página detiene las tandas que no han empezado. Con esta configuración de una sola vez, la tarjeta entrega las tandas a Home Assistant y terminan haga lo que haga tu móvil.

1. **Ajustes > Automatizaciones y escenas > Scripts > + Añadir script** (abajo a la derecha). En el script nuevo, abre el menú de tres puntos (arriba a la derecha) y elige **Editar en YAML**. Borra lo que haya y pega:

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

2. Guarda. Abre los ajustes del script (rueda dentada) y pon como **ID de entidad** `script.roborock_cleaning_card`. La tarjeta lo detecta por ese nombre. Si prefieres otro ID, añade `script: script.tu_nombre` a la configuración de la tarjeta.
3. Recarga la tarjeta (Ctrl+F5). Listo: la tarjeta envía todas las tandas a este script en una sola llamada y siguen aunque bloquees el móvil o cierres la página. Los botones Parar y Volver a la base también paran el script.

El script hace justo lo que hacía la tarjeta en el navegador: para cada tanda fija potencia y agua, lanza las habitaciones, espera a que el robot pase a `cleaning` y luego a `docked` (o `idle`) durante 2 minutos, y lanza la siguiente. Si el robot no empieza, la cola se detiene y Home Assistant muestra el script como fallido.

## Cómo funciona la limpieza

- **Toda la casa**: si no hay ninguna habitación elegida, el botón de limpiar limpia toda la casa con la potencia y el agua generales de Ajustes (y las pasadas del botón x1/x2/x3).
- **Por habitación**: al elegir una o más habitaciones, cada una aparece en Ajustes con su propia potencia, agua y pasadas (empiezan con los valores generales y se guardan).
- Al pulsar limpiar siempre pide confirmación.

## Novedades v1.1.0

- Se renombraron el repositorio, el archivo y el tipo de la tarjeta a `ha-roborock-vacuum-card` / `roborock-vacuum-card.js` / `custom:roborock-vacuum-card`. El tipo antiguo `custom:roborock-cleaning-card` sigue funcionando. Ver [Actualizar desde ha-cards](#actualizar-desde-ha-cards-v10x).
- Sin cambios de funcionalidad desde v1.0.4.

## Novedades v1.0.4

- Las tandas por habitación pueden correr en Home Assistant en vez del navegador: con el script opcional de arriba, siguen aunque bloquees el móvil o cierres la página.
- El diálogo de confirmación avisa cuando las tandas aún corren desde el navegador (script sin configurar) y pide mantener la app abierta y el móvil desbloqueado.
- Parar y Volver a la base también detienen el script de tandas en marcha.

## Novedades v1.0.3

- Icono propio en la cabecera de la tarjeta.
- Se quita el interruptor "Iguales para todas / Por habitación": el modo depende de si hay habitaciones elegidas.

## Cómo funciona

- **Limpieza**: el botón Limpiar llama a `vacuum.clean_area` con las Áreas elegidas. Con 2x o 3x pasadas llama a `vacuum.send_command` con `app_segment_clean` y los IDs de segmento leídos del mapeo de Áreas (la acción oficial no admite pasadas).
- **Potencia y agua** son ajustes del robot, no de cada limpieza. La tarjeta los aplica al pulsar una opción, o justo antes de cada tanda en el modo por habitación. Tras limpiar se quedan con los últimos valores.
- **Apagado** es la opción llamada `off` en la lista de potencias del aspirador y en el select de agua.
- **Tandas por habitación**: la tarjeta agrupa las habitaciones con la misma potencia, agua y pasadas. Con el `script.roborock_cleaning_card` opcional, la tarjeta envía todas las tandas a ese script en una sola llamada y Home Assistant las ejecuta: para cada tanda fija potencia y agua, lanza la limpieza, espera a que el robot pase a `cleaning` y luego a `docked` (o `idle`) durante 2 minutos, y lanza la siguiente. Sin el script, la tarjeta hace lo mismo desde la pestaña del navegador.

## Limitaciones

- Sin el script opcional, las tandas las controla la pestaña del navegador. Si cierras o recargas la página, o el móvil suspende la app, las tandas que no han empezado no se lanzan. La tanda en curso termina. El diálogo de confirmación avisa en ese caso. Con el script, las tandas corren en Home Assistant y no dependen del navegador.
- El final de una tanda se detecta cuando el estado del aspirador pasa de `cleaning` a `docked` (en el script: `docked` o `idle` durante 2 minutos). Si tu robot termina en otro estado, la cola se para y la tarjeta o Home Assistant lo avisa. Si tu base lava la mopa a mitad de limpieza y esa pausa aparece como `docked` más de 2 minutos, la siguiente tanda puede lanzarse antes de tiempo.
- El robot vuelve a la base entre tandas.
- Los presets se guardan con `frontend/set_user_data` (por usuario de Home Assistant, compartidos entre tus dispositivos), con una copia en el almacenamiento local del navegador.
- Las pasadas 2x y 3x dependen de `app_segment_clean` y de los IDs de segmento del mapeo de Áreas. Si no se pueden leer, la tarjeta limpia una pasada y lo avisa. Este comando no es una acción documentada de Home Assistant y puede comportarse distinto según el firmware.
- El mapa muestra lo que dibuja la integración oficial. Esta tarjeta no dibuja nada encima.
- Probada con un Home Assistant simulado, no con todos los modelos de Roborock. Abre una incidencia con tu modelo y lo que ves.

## Solución de problemas

- **La tarjeta no carga**: revisa la URL del recurso y recarga con Ctrl+F5. Abre la consola del navegador y busca `ROBOROCK-VACUUM-CARD`.
- **No salen habitaciones**: mapea los segmentos del aspirador a Áreas en los ajustes de la entidad.
- **Falta agua o ruta**: indica `mop_intensity_entity` y `mop_mode_entity`.
- **Mapa equivocado**: indica `map_entity`.

## Contribuir

Se aceptan incidencias y pull requests. Para añadir un idioma, añade un bloque de traducciones al diccionario `EN` del principio de `dist/roborock-vacuum-card.js` y un caso en `_lang()`.

## Licencia

MIT. Ver [LICENSE](LICENSE). Este proyecto no está afiliado a Roborock.
