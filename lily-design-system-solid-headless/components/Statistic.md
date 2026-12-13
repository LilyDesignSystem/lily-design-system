# Statistic

A numeric value display with title, optional prefix (e.g. currency symbol), and optional suffix (e.g. unit or %). The value is supplied pre-formatted — the consumer is responsible for number formatting / locale.

## Props

- `class` — string, optional. CSS class name.
- `title` — string, REQUIRED. Statistic label/heading.
- `value` — string, REQUIRED. Pre-formatted value text.
- `prefix` — JSX.Element, optional. Element before the value.
- `suffix` — JSX.Element, optional. Element after the value.
- `label` — string, optional. aria-label override (defaults to "{title}: {value}").
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<Statistic
  title="Revenue"
  value="123,456"
  prefix="$"
  suffix="USD"
/>
```

## Accessibility

- role="group" on the container
- aria-label is consumer-provided or auto-composed as "{title}: {value}"

## Internationalization

- All user-facing strings are consumer-supplied; numbers are pre-formatted by the consumer.

## References

- Ant Design Statistic: https://ant.design/components/statistic
