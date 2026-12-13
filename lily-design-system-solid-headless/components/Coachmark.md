# Coachmark

An anchored popover that spotlights and explains a single feature. Inspired by Adobe Spectrum.

## Props

- `class` — string, optional. CSS class name.
- `open` — boolean, default false. Whether the coachmark is visible.
- `title` — string, REQUIRED. Heading text.
- `description` — string, optional. Body text.
- `dismissLabel` — string, REQUIRED. Accessible label for the dismiss button.
- `onDismiss` — dismiss click handler.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Behavior

- Renders `<div role="dialog" aria-modal="false">`
- Generates stable ids with createUniqueId() for aria-labelledby and aria-describedby
- aria-describedby is only set when `description` is provided

## Headless rules

- No CSS, no inline styles
- All user-facing strings are consumer-supplied (i18n)

## References

- Adobe Spectrum Coachmark: https://spectrum.adobe.com/page/coach-mark/
- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
