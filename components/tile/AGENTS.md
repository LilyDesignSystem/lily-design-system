# Tile

## Metadata

- Component: tile
- PascalCase: Tile
- Description: a grouping container that presents related content in a structured format, often as a single clickable area
- Purpose: Groups related content as one block, often a link to something larger.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .tile
- Interactive: no

## Key Behaviors

- Uses `<div>` element for flexible content grouping
- Static: the tile itself is never a click target; to make it act, put a link or `<button>` inside

## ARIA

- With a `label`, the root is `role="group"`, because a plain `<div>` cannot be named
- `aria-label` -- describes the tile for screen readers

## Keyboard

- None of its own: links and buttons inside the tile take focus and keys natively

## Props

- `label`: string (optional) -- accessible label for the tile
- `children`: slot (required) -- tile content
- `...restProps`: Any additional HTML attributes

## Acceptance Criteria

- [ ] Renders <div> element with class="tile"
- [ ] Has aria-label attribute when provided
- [ ] The tile itself has no tabindex and no button role
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS -- fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .tile in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/tile.html
