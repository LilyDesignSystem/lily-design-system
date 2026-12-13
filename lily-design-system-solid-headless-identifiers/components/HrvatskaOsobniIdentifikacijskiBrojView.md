# HrvatskaOsobniIdentifikacijskiBrojView

A headless display component for showing Croatia's Osobni identifikacijski broj (OIB) in a read-only format.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — string, default "". The identifier string to display.
- `...restProps` — additional HTML attributes spread onto the `<span>`.

## Usage

```tsx
<HrvatskaOsobniIdentifikacijskiBrojView
  label="Personal Identification Number"
  value={value}
/>
```

## Accessibility

- A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.

## References

- https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia)
