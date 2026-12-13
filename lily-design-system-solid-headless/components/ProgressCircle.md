# ProgressCircle

A headless circular progress indicator that renders a `<div>` with ARIA progressbar semantics including aria-valuenow, aria-valuemin, and aria-valuemax. Unlike a linear progress bar, the progress circle is intended for radial layout, commonly used for loading indicators, completion percentages, and dashboard widgets. Consumers provide their own CSS to create the circular visual representation using the ARIA value attributes.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the progress indicator via aria-label.
- `value` — number, default 0. Current progress value.
- `min` — number, default 0. Minimum value of the progress range.
- `max` — number, default 100. Maximum value of the progress range.
- `children` — JSX.Element, optional. Content rendered inside (e.g., percentage text).
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<ProgressCircle
  label="Upload"
  value={75}
/>
```

```tsx
<ProgressCircle
  label="Upload"
  value={75}
>
  <span>75%</span>
</ProgressCircle>
```

```tsx
<ProgressCircle
  label="Loading"
  value={30}
/>
```

## Keyboard

- None — this is a passive, read-only display element.

## Accessibility

- role="progressbar" identifies the element as a progress indicator
- aria-label provides the accessible name
- aria-valuenow communicates the current progress value
- aria-valuemin and aria-valuemax define the progress range

## Internationalization

- The label prop is the only user-facing text; no hardcoded strings
- Inner content (e.g., percentage) comes through children prop

## References

- WAI-ARIA Meter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/meter/
- MDN role="progressbar": https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/progressbar_role
