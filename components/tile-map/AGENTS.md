# TileMap

## Metadata

- Component: tile-map
- PascalCase: TileMap
- Description: a tile cartogram map with configurable layers for geographic data visualization
- Purpose: Shows geographic data as equal tiles, one per place, so small places are not lost.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .tile-map
- Interactive: yes

## Key Behaviors

- Displays geographic data as a grid of equal-sized tiles (cartogram)
- Each tile represents a geographic unit (state, country, region)
- Tiles can be colored, labeled, and made interactive
- Consumer provides tile positioning and styling
- Supports multiple data layers

## ARIA

- `role="group"` with `aria-label` for the overall map; not `role="img"`, which would hide the focusable tiles (P80-T9)
- `aria-roledescription="tile map"` for the map container
- Each tile names its place and value in its text or `aria-label`, never colour alone; the map reads without the drawing

## Keyboard

- Arrow keys navigate between tiles
- Enter/Space activates focused tile
- Escape deselects

## Props

- `label`: string (required) -- accessible label describing the map
- `children`: slot (required) -- map layer content (tile-map-layer components or custom)
- `data`: array (optional) -- geographic tile data
- `...restProps`: Any additional HTML attributes

## Acceptance Criteria

- [ ] Renders <div> element with class="tile-map"
- [x] Has role="group" with aria-label (P80-T9)
- [x] Every tile's accessible name gives its place and value (a test per port)
- [ ] Has aria-roledescription="tile map"
- [ ] Arrow keys navigate between tiles
- [ ] Enter/Space activates focused tile
- [ ] Escape deselects
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS -- fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .tile-map in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/tile-map.html
- Reuters Graphics TileMap component
