# ScrollBar

A headless scrollbar track element that provides the ARIA scrollbar role and value attributes for a custom scrollbar control. Renders a focusable `<div>` with orientation, value range, and accessible labeling, and owns the keyboard: the keys move the value. The consumer provides the visual thumb element as children, scrolls its content to the value, and implements drag handling.

## Props

- `class` — string, optional. CSS class name.
- `orientation` — "vertical" | "horizontal", default "vertical". The scrollbar direction.
- `value` — number, optional. The scroll position (controlled when given), reflected in aria-valuenow.
- `defaultValue` — number, default 0. The starting position when uncontrolled.
- `min` — number, default 0. The start of the range.
- `max` — number, default 100. The end of the range.
- `step` — number, default 1. The arrow-key increment.
- `pageStep` — number, default 10. The Page Up / Page Down increment.
- `controls` — string, optional. The id of the scrolled element, via aria-controls.
- `onChange` — (value: number) => void, optional. Called with the new value on a key.
- `label` — string, required. Accessible name for the scrollbar via aria-label.
- `children` — JSX.Element, required. ScrollBar content, typically the draggable thumb element.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<ScrollBar
  orientation="vertical"
  label="Scroll"
  controls="messages"
  value={position}
  onChange={setPosition}
>
  <div>thumb</div>
</ScrollBar>
```

```tsx
<ScrollBar
  orientation="horizontal"
  label="Timeline scroll"
>
  <div class="thumb"></div>
</ScrollBar>
```

```tsx
<ScrollBar
  orientation="vertical"
  label="Page scroll"
  value={scrollPos}
  onChange={setScrollPos}
>
  <div class="thumb"></div>
</ScrollBar>
```

## Keyboard

- Arrow Up/Left: decrease value by step
- Arrow Down/Right: increase value by step
- Page Up/Down: decrease/increase value by pageStep
- Home: value to min
- End: value to max The value is clamped to [min, max].

## Accessibility

- role="scrollbar" identifies the element as a scrollbar control
- aria-orientation indicates horizontal or vertical direction
- aria-valuenow/aria-valuemin/aria-valuemax track scroll position
- aria-label provides the accessible name

## Internationalization

- The label prop externalizes the accessible label string

## References

- WAI-ARIA scrollbar role: https://www.w3.org/TR/wai-aria-1.2/#scrollbar
