# AotearoaNationalHealthIndexInput

A headless input for entering New Zealand's National Health Index (NHI) Number.

- Element: `<lily-aotearoa-national-health-index-input>`

## Usage

From the Storybook story, `components/aotearoa-national-health-index-input.stories.ts`.

```html
<lily-aotearoa-national-health-index-input
  label="National Health Index (NHI) Number"
></lily-aotearoa-national-health-index-input>
```

## Format

Seven-character identifier (three letters, four digits). The legacy AAANNNC format uses a Modulus-11 check digit over the six preceding characters; an expanded AAANNAX format (issued from July 2026) uses a Modulus-23 check digit instead, to extend the identifier space.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/aotearoa-national-health-index-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/NHI_Number
