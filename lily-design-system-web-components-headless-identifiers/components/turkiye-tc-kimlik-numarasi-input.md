# TurkiyeTcKimlikNumarasiInput

A headless input for entering Turkey's T.C. Kimlik Numarası.

- Element: `<lily-turkiye-tc-kimlik-numarasi-input>`

## Usage

From the Storybook story, `components/turkiye-tc-kimlik-numarasi-input.stories.ts`.

```html
<lily-turkiye-tc-kimlik-numarasi-input
  label="T.C. Kimlik Numarası"
></lily-turkiye-tc-kimlik-numarasi-input>
```

## Format

Eleven digits; digits 10-11 are computed check digits, the last always even.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/turkiye-tc-kimlik-numarasi-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Turkish_Identification_Number
