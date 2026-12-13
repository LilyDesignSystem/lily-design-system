# MagyarorszagTajSzamInput

A headless input for entering Hungary's Társadalombiztosítási Azonosító Jel (TAJ).

- Element: `<lily-magyarorszag-taj-szam-input>`

## Usage

From the Storybook story, `components/magyarorszag-taj-szam-input.stories.ts`.

```html
<lily-magyarorszag-taj-szam-input
  label="Társadalombiztosítási Azonosító Jel (TAJ)"
></lily-magyarorszag-taj-szam-input>
```

## Format

Nine digits, SSS SSS SSK. The ninth digit is a check digit from alternating weights 3 and 7 over the first eight, Modulus 10.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/magyarorszag-taj-szam-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Hungary
