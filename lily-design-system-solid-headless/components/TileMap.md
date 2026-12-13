# TileMap

A tile cartogram map: a grid of equal-sized tiles where each tile represents a geographic unit (state, country, region) so all units have equal visual weight regardless of their physical size. The component is a structural wrapper — the consumer provides tile positioning, colour, and content as children. Headless arrow-key navigation moves focus between tiles whose `[data-tile]` attribute is present; Enter / Space dispatch a `tile-activate` CustomEvent on the focused tile; Escape blurs the focused tile.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label describing the map.
- `children` — JSX.Element, required. Tile layer content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Accessibility

- role="group" + aria-label + aria-roledescription="tile map" on the wrapper; not role="img", which would hide the tiles (P80-T9)
- Each tile names its own place and value (text or aria-label), never colour alone
- Tiles must be focusable (tabindex=0 or -1) for arrow-key nav to find them
