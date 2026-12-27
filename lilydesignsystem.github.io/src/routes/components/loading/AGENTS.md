# Loading

## Metadata

- Component: loading
- PascalCase: Loading
- Description: a loading indicator, such as text, or image, or animation
- Purpose: Tells the user that something is on its way and they should wait, announced politely to a screen reader.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .loading
- Interactive: no

## Key Behaviors

- Uses `<div>` element with `role="status"` for screen reader announcements
- `aria-live="polite"` announces loading state changes without interrupting
- `aria-label` names the region; the text inside is what a screen reader reads out when it changes
- One status region for one wait: never a `progress-spinner` or another live region inside. The moving shape is `aria-hidden="true"`,
  and motion of more than five seconds stops under reduced motion or can be paused (WCAG 2.2.2); see "Loading rule" in index.md

## ARIA

- `role="status"` -- creates an ARIA live region for loading announcements
- `aria-live="polite"` -- announces changes without interrupting current speech
- `aria-label` -- describes the loading state

## Keyboard

- None -- loading indicators are informational, not interactive

## Props

- `label`: string (optional) -- the accessible name of the region; it has no default, and it does not replace the text inside
- `live`: `"polite"` | `"assertive"` | `"off"` (default: `"polite"`) -- the live region's `aria-live`: `"assertive"` interrupts the screen reader, for a message the user must hear at once; `"off"` announces nothing
- `atomic`: boolean (optional) -- the live region's `aria-atomic`: `true` reads the whole region when it changes, `false` only the part that changed; left out by default
- `children`: slot (optional) -- loading indicator content
- `...restProps`: Any additional HTML attributes

## Styles

The headless component ships no CSS. The themes draw the ring as `::before`, beside the words inside, so the words never
turn or get squeezed; a child with `aria-hidden="true"`, your own shape, replaces the ring. Motion (tasks.md P96-T7): the ring turns once per
`--lily-duration-loading` (0.8s), the duration shared with `progress-spinner` and `skeleton`; it is 0s under
`prefers-reduced-motion: reduce` and `data-motion="reduce"`, so no arc keeps travelling. The `role="status"` text is
untouched.

## Acceptance Criteria

- [ ] Renders <div> element with class="loading"
- [ ] Has role="status"
- [ ] Has aria-live="polite"
- [ ] Has aria-label attribute
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS -- fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .loading in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/loading.html
