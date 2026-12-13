# IndonesiaNomorIndukKependudukanInput

A headless input for entering Indonesia's Nomor Induk Kependudukan (NIK).

- Element: `<lily-indonesia-nomor-induk-kependudukan-input>`

## Usage

From the Storybook story, `components/indonesia-nomor-induk-kependudukan-input.stories.ts`.

```html
<lily-indonesia-nomor-induk-kependudukan-input
  label="Nomor Induk Kependudukan (NIK)"
></lily-indonesia-nomor-induk-kependudukan-input>
```

## Format

Sixteen digits: region, date of birth (+40 to day for females), serial. No check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/indonesia-nomor-induk-kependudukan-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Indonesia
