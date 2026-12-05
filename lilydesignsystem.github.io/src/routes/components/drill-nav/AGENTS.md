# DrillNav

## Metadata

- Component: drill-nav
- PascalCase: DrillNav
- Description: a navigation area that shows one level of a hierarchy at a time, with a way back
- Purpose: Takes a person through a deep hierarchy of links one level at a time, such as departments in a drawer, with a way back.
- Status: experimental — added 2026-12-05; not yet exercised with a screen reader
- HTML tag: <nav>
- CSS class: .drill-nav
- Interactive: yes

## Key Behaviors

- Renders a `<nav>` named by `label`; the levels are `drill-list`s, nested inside the `drill-list-item` that opens them
- `path` holds the `value` of each open row, from the top level down; it is two-way bindable and starts empty
- Only the deepest open level can be seen and reached: the other rows of each level on the way are `hidden`
- Moves focus only after a press: into the opened level (its back button, or its first focusable element), or back to the button that opened it. A change of `path` from outside moves no focus
- Sets `data-depth` (how many levels are open) and, once a button has been pressed, `data-direction` (`forward` or `back`) for the consumer's animation
- Handles no Escape, history or routing: inside a modal `drawer`, Escape closes the drawer; sync `path` with the page's history if Back should go up a level
- Ships no CSS and no text; sliding is the theme's work

## ARIA

- `aria-label={label}` -- names the navigation landmark
- No `role="menu"` and no `role="tree"`: these are ordinary links and disclosure buttons

## Keyboard

- Tab / Shift+Tab: move through the links and buttons of the level shown
- Enter / Space: press a `drill-button` or `drill-back-button` (native buttons)

## Props

- `label`: string (required) -- accessible name of the navigation
- `path`: string[] (default: `[]`) -- the open rows, top level first; bindable
- `children`: slot (required) -- the top-level `drill-list`
- `...restProps`: unknown -- additional attributes spread onto the `<nav>`

## Acceptance Criteria

- [ ] Renders a `<nav>` with class="drill-nav"
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- Not yet checked with a screen reader.
- Without script (or before it runs) every level is shown, so no link is out of reach; the buttons do nothing.

## References

- Documentation: index.md
- CSS class: .drill-nav in css-style-sheet-template.css
- WAI-ARIA disclosure navigation: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
