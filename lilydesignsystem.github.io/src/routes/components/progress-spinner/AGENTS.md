# ProgressSpinner

## Metadata

- Component: progress-spinner
- PascalCase: ProgressSpinner
- Description: an indeterminate spinning progress indicator
- Purpose: Shows that something is loading when the time it will take is not known.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .progress-spinner
- Interactive: no

## Key Behaviors

- Renders a `<div>` with `role="status"` for implicit live region semantics
- Uses `aria-live="polite"` to ensure screen readers announce the loading state without interruption
- Provides `aria-label` for accessible naming of the loading state
- Accepts an optional `children` slot for content inside (e.g., loading text)
- Say what is loading in text inside, visible or in a `screen-reader-span`; never put the spinner inside `loading` or another live
  region; see "Loading rule" in index.md
- Spreads `restProps` for consumer customization

## ARIA

- `role="status"` -- identifies the element as a status region that receives non-urgent updates
- `aria-label="..."` -- provides an accessible name describing what is loading
- `aria-live="polite"` -- ensures content changes are announced by screen readers at the next opportunity without interrupting

## Keyboard

- No keyboard interactions — this is a passive element

## Props

- `label`: string (required) -- accessible name describing the loading state via `aria-label`
- `live`: `"polite"` | `"assertive"` | `"off"` (default: `"polite"`) -- the live region's `aria-live`: `"assertive"` interrupts the screen reader, for a message the user must hear at once; `"off"` announces nothing
- `atomic`: boolean (optional) -- the live region's `aria-atomic`: `true` reads the whole region when it changes, `false` only the part that changed; left out by default
- `children`: slot (default: `undefined`) -- optional content rendered inside (e.g., "Loading...")
- `...restProps`: unknown -- additional attributes spread onto the `<div>`

## Styles

The headless component ships no CSS. The themes draw the ring as `::before`, beside the words inside, so the words never
turn or get squeezed; a child with `aria-hidden="true"`, your own shape, replaces the ring. Motion (tasks.md P96-T7): the ring turns once per
`--lily-duration-loading` (0.8s), the duration shared with `loading` and `skeleton`; it is 0s under
`prefers-reduced-motion: reduce` and `data-motion="reduce"`, so no arc keeps travelling.

## Acceptance Criteria

- [ ] Renders <div> element with class="progress-spinner"
- [ ] Has aria-label attribute
- [ ] Has role="status"
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .progress-spinner in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/progress-spinner.html
- WAI-ARIA `status` role: https://www.w3.org/WAI/ARIA/apd/roles/status/
- MDN `aria-live`: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-live
