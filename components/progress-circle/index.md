# Progress Circle

A progress circle indicates completion status using a `<div>` with ARIA Progress semantics. Unlike a linear progress bar, the progress circle is intended to convey progress in a radial layout, commonly used for loading indicators, completion percentages, and dashboard widgets. The component is headless, so consumers provide their own CSS to create the circular visual representation using the ARIA value attributes.

**Status:** stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.

## Implementation Notes

- Renders a `<div>` with `role="progressbar"` and full ARIA value attributes
- Provides `aria-valuenow`, `aria-valuemin`, and `aria-valuemax` to communicate progress to screen readers
- Accepts an optional `children` slot for content inside the circle (e.g., percentage text)
- Sets the `--progress` custom property to how far the value is through its range, 0 to 100, so a stylesheet can draw it; the reference themes draw a ring from it, with the content in its clear centre
- Uses `aria-label` for accessible naming
- Spreads `restProps` for consumer customization

## Props

- `label`: string (required) -- accessible name for the progress indicator via `aria-label`
- `value`: number (default: `0`) -- current progress value
- `min`: number (default: `0`) -- minimum value of the progress range
- `max`: number (default: `100`) -- maximum value of the progress range
- `children`: slot (default: `undefined`) -- optional content rendered inside (e.g., percentage text)
- `...restProps`: unknown -- additional attributes spread onto the `<div>`

## Usage

Dashboard widget showing project completion:

```svelte
<ProgressCircle
  label="Project completion"
  value={75}
  max={100}
>
  <span>75%</span>
</ProgressCircle>
```

Profile completion indicator:

```svelte
<ProgressCircle
  label="Profile completion"
  value={4}
  min={0}
  max={6}
>
  <span>4 of 6</span>
</ProgressCircle>
```

File upload card with circular indicator:

```svelte
<ProgressCircle
  label="Uploading document"
  value={42}
>
  <span>42%</span>
</ProgressCircle>
```

## Loading rule

- **Say what is loading, in words**: the `label` names the task ("Uploading report.pdf"), and visible text gives the same.
- **Say it once.** A `progressbar` is not a live region, so its steps are not announced. If the person must hear that the work has
  ended, change the text of one `role="status"` element once, not at each percent. Do not put the circle inside that element.
- **The moving shape is decoration.** An SVG ring inside is `aria-hidden="true"`; the number is text.
- **It can stop.** Anything that moves for more than five seconds beside other content stops under
  `prefers-reduced-motion: reduce` and `data-motion="reduce"`, or has a way to pause it (WCAG 2.2.2). The number stays.

## Keyboard Interactions

None -- this component is a passive, read-only display.

## ARIA

- `role="progressbar"` -- identifies the element as a progress indicator
- `aria-label="..."` -- provides an accessible name for the progress indicator
- `aria-valuenow` -- the current progress value
- `aria-valuemin` -- the minimum value of the progress range
- `aria-valuemax` -- the maximum value of the progress range

## When to Use

- Use ProgressCircle for compact progress displays in dashboards and widget cards where a radial indicator fits the layout.
- Use ProgressCircle when you want to show a percentage value inside the indicator via the children slot.
- Use ProgressCircle for upload or processing progress in space-constrained areas such as file cards or notification badges.
- Use ProgressCircle for profile completion indicators or skill ratings in user interfaces.

## When Not to Use

- Do not use ProgressCircle for indeterminate loading when no percentage is available -- use ProgressSpinner instead.
- Do not use ProgressCircle for standard linear progress bars such as form wizards or file downloads -- use Progress instead.
- Do not use ProgressCircle for static scalar measurements like disk usage or battery level -- use Meter instead.

## Headless

The ProgressCircle headless component provides a `<div>` with `role="progressbar"` and full ARIA value attributes (`aria-valuenow`, `aria-valuemin`, `aria-valuemax`) plus `aria-label` for accessible naming. The consumer provides all visual styling, including the circular SVG or CSS rendering and any inner content.

## Styles

The consumer provides all CSS styling. The component renders with a `.progress-circle` class for targeting. No default styles are included — this is a fully headless component.

## Testing

- Verify the component renders a `<div>` element with class `progress-circle`
- Verify `role="progressbar"` -- identifies the element as a progress indicator
- Verify aria-label="..."` -- provides an accessible name for the progress indicator
- Verify pass-through attributes are applied

## Advice

- **Designers**: Use a ring or arc visual with clear fill to indicate progress, and display the percentage value in the center of the circle for quick readability.
- **Developers**: Use the ARIA value attributes to drive your CSS or SVG arc calculations, keeping the visual and semantic states synchronized.

## Related components

- `progress` — a horizontal progress bar showing completion
- `progress-spinner` — an indeterminate spinning progress indicator
- `loading` — a loading indicator, such as text, or image, or animation

## Known limitations

None known.

## References

- WAI-ARIA Meter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/meter/
- MDN `role="progressbar"`: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/progressbar_role

---

Lily™ and Lily Design System™ are trademarks.
