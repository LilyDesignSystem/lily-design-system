# RailNav

## Metadata

- Component: rail-nav
- PascalCase: RailNav
- Description: a named navigation rail that folds to icons and expands again
- Purpose: Keeps an application's main destinations beside the page, with their names or as icons only, so the work area can be wider.
- Status: experimental — added 2026-12-05; not yet exercised with a screen reader
- HTML tag: <nav>
- CSS class: .rail-nav
- Interactive: yes

## Key Behaviors

- Renders a `<nav>` named by `label`, with `data-state="expanded"` or `"compact"` for theme CSS
- With `collapsible` (the default), renders a fold button, `rail-nav-toggle`, before the content. Its text is `collapseLabel` while expanded and `expandLabel` while compact; it is the same element in both, so it keeps focus
- Compact, the button also reveals that text beside it on hover and keyboard focus
- `expanded` is the application's to read and set: to remember a preference, or to expand the rail and move focus into a search field
- The content is the consumer's: usually a list of `rail-link`s
- Handles no routing, breakpoint, storage or search

## ARIA

- `aria-label={label}` -- names the navigation landmark
- The fold button's name is its visible-or-visually-hidden text; no `aria-expanded`, because folding hides no content
- The revealed copy of a label is `aria-hidden="true"`: it repeats the name

## Keyboard

- Tab / Shift+Tab: the fold button, then each link
- Enter / Space: fold or expand; focus stays on the button
- Escape: hide a revealed label, without closing a surrounding dialog or drawer

## Props

- `label`: string (required) -- accessible name of the navigation
- `expanded`: boolean (default: true) -- bindable. React and Solid: `expanded` with `onExpandedChange`, or `defaultExpanded`. Web Components: the `compact` attribute and a `lily-change` event. Blazor: `Expanded` with `ExpandedChanged`. Nunjucks and Alpine: see their docs
- `collapsible`: boolean (default: true) -- false renders no fold button, for a rail inside a `drawer`
- `expandLabel`: string (required while collapsible) -- the fold button's text while compact
- `collapseLabel`: string (required while collapsible) -- the fold button's text while expanded
- `icon`: slot (optional) -- the fold button's icon, decorative
- `children`: slot -- the list of rail links
- `...restProps`: unknown -- additional attributes spread onto the `<nav>`
- Closing (fixed): Escape, or the pointer and focus leaving, hides a revealed label
- Delay: a revealed label shows at once and hides 100 ms after the pointer leaves; both are fixed

## Example

`/rail-navigation` in the SvelteKit examples app: one destination list as a sidebar, a folded rail and, on a narrow screen,
inside `drawer` with `collapsible={false}`; `e2e/rail-navigation.spec.ts` checks it.

## Native platform

- Decision: native
- Uses: nav, button; the revealed label is a popover="manual" element
- Could use: popover="hint" and interestfor later; CSS anchor positioning for placement
- Notes: P67-T2 (2026-12-05): the hover, focus and Escape behaviour is shared/tooltip-trigger.ts, as for tooltip's triggerId.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders a `<nav>` with class="rail-nav"
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- Not yet checked with a screen reader.
- Without script the rail stays as rendered: the links work, the fold button does nothing.
- On a touch screen a compact rail reveals no label; offer the expanded rail or a drawer there.

## References

- Documentation: index.md
- CSS class: .rail-nav in css-style-sheet-template.css
- Components: rail-link, tooltip, drawer, navigation-menu
- WCAG 2.2 SC 1.4.13 Content on Hover or Focus: https://www.w3.org/TR/WCAG22/#content-on-hover-or-focus
