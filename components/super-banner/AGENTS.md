# SuperBanner

## Metadata

- Component: super-banner
- PascalCase: SuperBanner
- Description: a super-banner communicates a high-priority state that affects an entire app, experience, process, or system
- Purpose: Interrupts the reader to say that the whole service is affected, such as an outage or a legal change, so they cannot miss it. It is an assertive alert, so use one at a time and only when everything else is secondary.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .super-banner
- Interactive: yes

## Key Behaviors

- Uses `<div>` element with `role="alert"` for immediate screen reader announcement
- `aria-live="assertive"` interrupts current speech
- May include a dismiss button

## ARIA

- `role="alert"` -- announces the banner content immediately
- `aria-live="assertive"` -- interrupts current speech for high-priority messages
- `aria-label` -- optional description of the banner purpose

## Keyboard

- Tab: Focus the dismiss button (if dismissable)
- Enter/Space: Dismiss the banner (if dismissable)

## Props

- `label`: string (optional) -- accessible label for the super banner
- `dismissable`: boolean (default: false) -- whether the banner can be dismissed
- `ondismiss`: callback (optional) -- handler called when dismissed
- `live`: `"polite"` | `"assertive"` | `"off"` (default: `"assertive"`) -- the live region's `aria-live`: `"assertive"` interrupts the screen reader, for a message the user must hear at once; `"off"` announces nothing
- `atomic`: boolean (optional) -- the live region's `aria-atomic`: `true` reads the whole region when it changes, `false` only the part that changed; left out by default
- `children`: slot (required) -- banner content
- `...restProps`: Any additional HTML attributes
- Closing (fixed): the React, Vue, Solid and Web Components versions render a dismiss button; in the others nothing closes it (tasks.md P65-T30).

## Acceptance Criteria

- [ ] Renders <div> element with class="super-banner"
- [ ] Has role="alert"
- [ ] Has aria-live="assertive"
- [ ] Dismiss functionality works when dismissable
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS -- fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .super-banner in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/super-banner.html
