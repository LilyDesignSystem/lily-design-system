# TabPanel

A content panel associated with a tab in a tab bar. Inspired by Adobe Spectrum.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, REQUIRED. aria-label for the panel.
- `labelledBy` — string, optional. ID of the tab button that controls this panel. When provided, sets aria-labelledby and omits aria-label.
- `selected` — boolean, default false. Whether the panel is the currently selected one.
- `children` — JSX.Element, optional. Panel content.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Behavior

- role="tabpanel"
- tabIndex={0} so the panel is focusable for keyboard users
- hidden when not selected

## Headless rules

- No CSS, no inline styles
- All user-facing strings are consumer-supplied (i18n)

## References

- WAI-ARIA Tabs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
