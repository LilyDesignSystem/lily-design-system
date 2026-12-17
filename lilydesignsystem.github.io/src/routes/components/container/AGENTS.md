# Container

## Metadata

- Component: container
- PascalCase: Container
- Description: a generic block-level content container
- Purpose: Groups content in a plain block that carries no meaning of its own, for styling or layout.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .container
- Interactive: no

## Key Behaviors

- Renders a `<div>` element with class `container`
- Accepts `className` for additional CSS classes
- Accepts a `children` slot for arbitrary content
- Spreads `restProps` onto the `<div>` for consumer customization
- Inset: a consumer's `data-inset` (such as `"md"`) names the theme spacing step its stylesheet applies on every
  side; it is also the query container for a grid laid out by container width. Recipes:
  `recipes/flex-stack/stack-cluster-inset.html` and `recipes/grid/columns-by-container-width.html` (tasks.md P96-T11,
  P96-T12)

## ARIA

- No specific ARIA — this is a generic container with no implied role

## Keyboard

- No keyboard interactions — this is a passive container

## Props

- `className`: string (optional) — extra CSS classes appended to `container`
- `children`: slot — content rendered inside the container

## Acceptance Criteria

- [ ] Renders `<div>` element with class="container"
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: `.container` in css-style-sheet-template.css
