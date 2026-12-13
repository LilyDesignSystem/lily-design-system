# TileMap

A tile cartogram map with configurable layers for geographic data visualization. Renders a `<div role="group">`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. Ported faithfully from the Svelte canonical: headless arrow-key navigation between the consumer's `[data-tile]` children, Enter/Space dispatches a bubbling "tile-activate" CustomEvent on the focused tile (unprefixed, matching every other framework port's event name exactly), Escape blurs. The consumer supplies tile positioning/styling/content.

- Element: `<lily-tile-map>`

## Usage

From the Storybook story, `components/tile-map.stories.ts`.

```html
<lily-tile-map label="US election results by state"
  ><div
    class="tile"
    data-tile
    tabindex="0"
    style="grid-column: 11; grid-row: 1"
  >
    ME
  </div>
  <div
    class="tile"
    data-tile
    tabindex="0"
    style="grid-column: 1; grid-row: 2"
  >
    AK
  </div></lily-tile-map
>
```

## Attributes

- `label` — REQUIRED. Accessible label describing the map, via aria-label.

## Keyboard

- ArrowRight/ArrowLeft — move focus to the next/previous [data-tile].
- ArrowDown/ArrowUp — move focus to the nearest tile below/above, scored by horizontal + vertical distance from the current tile.
- Enter/Space — dispatch "tile-activate" on the focused tile.
- `Escape` — blur the focused tile.

## References

- `components/tile-map/index.md` (canonical contract)
- Reuters Graphics TileMap component
