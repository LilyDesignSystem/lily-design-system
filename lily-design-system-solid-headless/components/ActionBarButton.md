# ActionBarButton

One action button inside an ActionBar. The `label` prop is REQUIRED to provide an accessible name via aria-label, since the button content is often an icon or short glyph. Defaults to type="button" to avoid accidental form submissions.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, REQUIRED. aria-label for the button.
- `type` — "button" | "submit" | "reset", default "button".
- `disabled` — boolean, default false.
- `onClick` — click handler.
- `children` — JSX.Element, optional. Button content (icon and/or text).
- `...restProps` — additional HTML attributes spread onto the `<button>`.

## Headless rules

- No CSS, no inline styles
- All user-facing strings are consumer-supplied (i18n)

## References

- Adobe Spectrum ActionBar: https://spectrum.adobe.com/page/action-bar/
- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
