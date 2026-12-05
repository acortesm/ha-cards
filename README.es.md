# Roborock Cleaning Card

[English](README.md) | [Español](README.es.md)

Tarjeta de Lovelace para Home Assistant que limpia **las habitaciones de tu Roborock elegidas desde las Áreas de Home Assistant**, con confirmación antes de que el robot empiece. Usa solo la **integración oficial de Roborock**. Sin integraciones personalizadas ni dependencias.

![Tarjeta en español](images/card-es.png)

## Características

- Recuadros de habitación a partir de las Áreas mapeadas en la integración de Roborock ("Map vacuum segments to areas"). Cada recuadro muestra el nombre del Área y el icono que le pusiste. Se pueden elegir una o varias habitaciones.
- Botones de **potencia** y **agua** con iconos por nivel (barras y una gota que se llena). Las dos secciones se pliegan y muestran el valor actual en el título, por ejemplo `Potencia: Equilibrado`.
- El modo de limpieza sale de la potencia y el agua: potencia con agua apagada es solo aspirar, las dos encendidas es aspirar y fregar, potencia apagada con agua es solo fregar. Con las dos apagadas el botón Limpiar se desactiva.
- **Presets por habitación**: cada habitación puede tener su potencia, agua y pasadas (1x, 2x, 3x). Los presets se guardan en los datos de usuario de Home Assistant. Las habitaciones con presets distintos se limpian por tandas, una tras otra.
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

1. En Home Assistant abre **HACS**.
2. Menú de tres puntos (arriba a la derecha) > **Repositorios personalizados**.
3. Repositorio: `https://github.com/acortesm/roborock-cleaning-card`. Tipo: **Panel** (Dashboard). Pulsa **Añadir**.
4. Busca **Roborock Cleaning Card** en HACS y pulsa **Descargar**.
5. Recarga el navegador (Ctrl+F5). HACS añade el recurso del panel solo. Si no lo hace, añádelo a mano (ver abajo).

Las actualizaciones aparecen en HACS cada vez que publiques una versión nueva.

### Manual

1. Descarga `roborock-cleaning-card.js` de la [última versión](https://github.com/acortesm/roborock-cleaning-card/releases/latest).
2. Cópialo a `/config/www/roborock-cleaning-card.js`.
3. **Ajustes > Paneles > tres puntos > Recursos** (activa el Modo avanzado en tu perfil si no sale). Añade la URL `/local/roborock-cleaning-card.js` como **Módulo JavaScript**.
4. Recarga el navegador (Ctrl+F5).

## Uso

Añade una tarjeta, elige **Manual** y pega:

```yaml
type: custom:roborock-cleaning-card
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

Ejemplo con todas las opciones:

```yaml
type: custom:roborock-cleaning-card
entity: vacuum.roborock_xxx
language: es
map_entity: image.roborock_xxx_planta_baja
mop_intensity_entity: select.roborock_xxx_mop_intensity
mop_mode_entity: select.roborock_xxx_mop_mode
```

## Cómo funciona

- **Limpieza**: el botón Limpiar llama a `vacuum.clean_area` con las Áreas elegidas. Con 2x o 3x pasadas llama a `vacuum.send_command` con `app_segment_clean` y los IDs de segmento leídos del mapeo de Áreas (la acción oficial no admite pasadas).
- **Potencia y agua** son ajustes del robot, no de cada limpieza. La tarjeta los aplica al pulsar una opción, o justo antes de cada tanda en el modo por habitación. Tras limpiar se quedan con los últimos valores.
- **Apagado** es la opción llamada `off` en la lista de potencias del aspirador y en el select de agua.
- **Tandas por habitación**: la tarjeta agrupa las habitaciones con la misma potencia, agua y pasadas. Para cada tanda fija potencia y agua, lanza la limpieza, espera a que el robot pase a `cleaning` y luego a `docked`, y lanza la siguiente.

## Limitaciones

- Las tandas las controla la pestaña del navegador. Si cierras o recargas la página, o el móvil suspende la app, las tandas que no han empezado no se lanzan. La tanda en curso termina.
- El final de una tanda se detecta cuando el estado del aspirador pasa de `cleaning` a `docked`. Si tu robot termina en otro estado, la cola se para y la tarjeta lo avisa.
- El robot vuelve a la base entre tandas.
- Los presets se guardan con `frontend/set_user_data` (por usuario de Home Assistant, compartidos entre tus dispositivos), con una copia en el almacenamiento local del navegador.
- Las pasadas 2x y 3x dependen de `app_segment_clean` y de los IDs de segmento del mapeo de Áreas. Si no se pueden leer, la tarjeta limpia una pasada y lo avisa. Este comando no es una acción documentada de Home Assistant y puede comportarse distinto según el firmware.
- El mapa muestra lo que dibuja la integración oficial. Esta tarjeta no dibuja nada encima.
- Probada con un Home Assistant simulado, no con todos los modelos de Roborock. Abre una incidencia con tu modelo y lo que ves.

## Solución de problemas

- **La tarjeta no carga**: revisa la URL del recurso y recarga con Ctrl+F5. Abre la consola del navegador y busca `ROBOROCK-CLEANING-CARD`.
- **No salen habitaciones**: mapea los segmentos del aspirador a Áreas en los ajustes de la entidad.
- **Falta agua o ruta**: indica `mop_intensity_entity` y `mop_mode_entity`.
- **Mapa equivocado**: indica `map_entity`.

## Contribuir

Se aceptan incidencias y pull requests. Para añadir un idioma, añade un bloque de traducciones al diccionario `EN` del principio de `dist/roborock-cleaning-card.js` y un caso en `_lang()`.

## Licencia

MIT. Ver [LICENSE](LICENSE). Este proyecto no está afiliado a Roborock.
