# Splitter

## Metadata

- Component: splitter
- PascalCase: Splitter
- Description: a draggable divider for resizing adjacent panels
- Purpose: Is the draggable divider between two resizable panels.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .splitter
- Interactive: yes

## Key Behaviors

- Renders a `<div>` element with `role="separator"` for ARIA semantics
- Sets `tabindex="0"` to make the separator keyboard-focusable
- Includes `aria-orientation` to indicate whether the split is horizontal or vertical
- Includes `aria-valuenow`, `aria-valuemin`, and `aria-valuemax` for communicating the current split position as a percentage (default: 50, min: 0, max: 100)
- The keys and a pointer drag are built in, from `shared/widget-keys.ts` (Alpine has its own, alike). Each change sets `--splitter-position` and reports the value; applying it to the panes is the consumer's CSS
- Dragging (tasks.md P85-T9): pressing the main button on the separator focuses it and takes pointer capture; the position is the pointer's place across the separator's parent element, as a percentage, from the inline start (the right in right-to-left) for a vertical separator and from the top for a horizontal one, kept within `min` and `max`. The move, up, cancel and lost-capture listeners are on the separator and exist only while a drag is under way
- The settled value (`onCommit`, the `commit` event in Vue and Angular, `OnCommit` in Blazor, `splitter-commit` in Web Components and HTML, `lily:commit` in Alpine): once per key press that moves it, and once at the end of a drag that moved it, whether it ends by pointerup, pointercancel or lost capture. Save the layout there, not on every change
- Spreads `restProps` onto the div for consumer customization
- Layout: `recipes/splitter/static-and-resizable-split.html` sets a static two-column split beside a resizable one,
  whose value the app copies to `--split-start` on the layout through the CSSOM; the card grid in its content pane
  drops columns as the pane is dragged wider (tasks.md P96-T12, tested in `browser-tests/layout-recipes.browser.ts`)

## ARIA

- `role="separator"` -- identifies the element as a separator between two regions
- `aria-label={label}` -- provides an accessible name describing the splitter's purpose
- `aria-orientation={orientation}` -- indicates whether the separator divides content horizontally or vertically
- `aria-valuenow` -- reports the current position
- `aria-valuemin={0}` -- the minimum allowed position value
- `aria-valuemax={100}` -- the maximum allowed position value

## Keyboard

- Tab: Moves focus to the splitter
- Arrow keys: ArrowLeft and ArrowRight move a vertical separator, swapped in right-to-left; ArrowUp and ArrowDown a horizontal one. Shift moves ten steps
- Home: Moves to the minimum position
- End: Moves to the maximum position
- Enter: Collapses to the minimum, and restores
- Arrow keys for the orientation: move by `step`; Shift moves ten steps

## Props

- `label`: string (required) -- accessible label for the splitter, applied via `aria-label`
- `orientation`: `"horizontal" | "vertical"` (default: `"vertical"`) -- the orientation of the split direction
- `step`: number (default: 1) -- how far one arrow press moves it; read when the keys attach (`step` attribute in Web Components, `data-step` in HTML and Nunjucks, `Step` in Blazor). A step that is not a positive number is an error
- `unitSize`: number (optional) -- pixels per unit. With it a drag is relative to where it was pressed (no jump when pressed inside the hit area), and with 1 the value is in CSS pixels; without it the value is the pointer's place across the parent, as a percentage (tasks.md P85-T9). `unit-size` in Web Components and `UnitSize` in Blazor; HTML, Nunjucks and Alpine.js do not take it yet. Blazor does not move `--splitter-position` when its value changes from outside. `--splitter-position` is `value * unitSize` px with it and `value`% without, set through the CSSOM when the splitter attaches and whenever the value changes from outside, so a strict `style-src` policy allows it (the Roadmaps audit, 2026-12-16).
- `onCommit`: (value) => void (optional) -- the settled value, after a moving key press or at the end of a drag (tasks.md P85-T9)
- `...restProps`: unknown -- additional attributes spread onto the `<div>` element

## Acceptance Criteria

- [ ] Renders <div> element with class="splitter"
- [ ] Has aria-label attribute
- [ ] Has role="separator"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .splitter in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/splitter.html
- WAI-ARIA Window Splitter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
- WAI-ARIA Separator Role: https://www.w3.org/TR/wai-aria-1.2/#separator

## Styles

- Hit area (tasks.md P96-T24): every reference theme keeps the drawn bar thin and widens what the pointer can hit with a
  transparent `::before`, to 24px (WCAG 2.5.8) and to 44px under `(pointer: coarse)` (2.5.5); the splitter is
  `position: relative` for it. The cursor is `col-resize`, or `row-resize` with `aria-orientation="horizontal"`.
