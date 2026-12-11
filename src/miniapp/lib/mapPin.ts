/**
 * The map pin, the same on Yandex and on the Leaflet fallback: a slim accent drop with a
 * white rim and a white dot, its tip on the point (26 × 36). Colours are theme tokens
 * (set through `style`, which SVG attributes do not read `var()` from everywhere).
 */
export const PIN_WIDTH = 26
export const PIN_HEIGHT = 36
export const PIN_HTML =
  `<svg width="${PIN_WIDTH}" height="${PIN_HEIGHT}" viewBox="0 0 26 36" aria-hidden="true" style="display:block;overflow:visible;filter:drop-shadow(0 2px 3px rgb(0 0 0 / .3))">` +
  '<path style="fill:var(--accent);stroke:var(--on-fill);stroke-width:2" d="M13 35C13 35 24.5 22.4 24.5 12.8A11.5 11.5 0 0 0 1.5 12.8C1.5 22.4 13 35 13 35Z"/>' +
  '<circle cx="13" cy="12.8" r="4.2" style="fill:var(--on-fill)"/>' +
  '</svg>'

/** OpenStreetMap's tile server; the attribution comes from `stadium.mapAttribution`. */
export const OSM_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
