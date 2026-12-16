# MenuGroup

## Metadata

- Component: menu-group
- PascalCase: MenuGroup
- Description: a labeled section of menu items within a menu
- Purpose: Labels a set of related items within a menu.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div> with role="group"
- CSS class: .menu-group
- Interactive: no (static container; menu interactions are on items)

## Key Behaviors

- Renders a <div role="group"> with required aria-label
- Renders a visible heading <div class="menu-group-heading" aria-hidden="true"> containing the label text
- Renders children (typically MenuItem components) after the heading

## ARIA

- `role="group"` on the container
- `aria-label` is the accessible name (required)
- Visible heading uses `aria-hidden="true"` to prevent double-announcement
- Themes style `.menu-group-heading`; their `::before` draws the label only for a group without that element, so the heading shows once (the Roadmaps audit, 2026-12-16)

## Keyboard

- Group itself is non-interactive
- Parent menu provides arrow-key navigation across items, Enter/Space to activate, Escape to close

## Props

- `label`: string (REQUIRED) -- section heading text and aria-label
- `children`: slot -- menu-item children
- `...restProps`: any additional HTML attributes
- Closing (fixed): the group closes nothing; the menu around it does.

## Native platform

- Decision: hand-rolled because ARIA menu grouping has no native element
- Uses: none (div role="group")
- Could use: none
- Notes: Child of menu.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <div> element with role="group" and class="menu-group"
- [ ] aria-label is present and equals the label prop
- [ ] Visible heading renders with class="menu-group-heading" and aria-hidden="true"
- [ ] Heading text equals the label prop
- [ ] Children are rendered after the heading
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .menu-group in css-style-sheet-template.css
- Adobe Spectrum Menu: https://spectrum.adobe.com/page/menu/
- WAI-ARIA Menubar Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubar/
