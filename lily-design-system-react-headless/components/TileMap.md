# TileMap

A tile cartogram map: a grid of equal-sized tiles where each tile represents a geographic unit (state, country, region) so all units have equal visual weight regardless of their physical size. The component is a structural wrapper — the consumer provides tile positioning, colour, and content.

## Props

- `className`: string (optional) — CSS class appended to `tile-map`
- `label`: string (required) — accessible label describing the map (`aria-label`)
- `children`: ReactNode (required) — tile layer content
- `...restProps`: unknown — additional attributes spread onto the `<div>`

## Keyboard

Each tile must be a focusable element with a `data-tile` attribute (typically `<button data-tile>`). Navigation skips disabled, hidden and inert tiles, leaving filters and nested maps to handle their own keys. The optional `onKeyDown` handler runs first and can call `preventDefault()` to cancel a key.

- `ArrowRight` / `ArrowLeft` — move focus through the tile order
- `ArrowUp` / `ArrowDown` — move focus to the nearest horizontal centre in the adjacent row
- `Enter` / `Space` — dispatch a `tile-activate` `CustomEvent` on the focused tile (consumer listens with `addEventListener("tile-activate", ...)`)
- `Escape` — blur the focused tile

## Usage

```tsx
import { useRef, useState, useEffect } from "react";
import TileMap from "./TileMap";

export function Libraries() {
  const root = useRef(null as HTMLDivElement | null);
  const [selected, setSelected] = useState("");
  useEffect(() => {
    const node = root.current!;
    const choose = (event: Event) => setSelected((event.target as HTMLElement).textContent ?? "");
    node.addEventListener("tile-activate", choose);
    return () => node.removeEventListener("tile-activate", choose);
  }, []);
  return (
    <div ref={root}>
      <TileMap label="Libraries by region">
        <button
          type="button"
          data-tile
          onClick={(event) => setSelected(event.currentTarget.textContent ?? "")}
        >
          North, 12
        </button>
        <button
          type="button"
          data-tile
          disabled
        >
          Central, unavailable
        </button>
        <button
          type="button"
          data-tile
          onClick={(event) => setSelected(event.currentTarget.textContent ?? "")}
        >
          South, 7
        </button>
      </TileMap>
      <p role="status">{selected}</p>
    </div>
  );
}
```

## References

- Reuters Graphics TileMap component
- WAI-ARIA roledescription: https://www.w3.org/TR/wai-aria-1.2/#aria-roledescription
