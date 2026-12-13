# PrathetThaiLekPrajamTuaPrachachonInput

A headless input for entering Thailand's เลขประจำตัวประชาชน (National ID).

- Element: `<lily-prathet-thai-lek-prajam-tua-prachachon-input>`

## Usage

From the Storybook story, `components/prathet-thai-lek-prajam-tua-prachachon-input.stories.ts`.

```html
<lily-prathet-thai-lek-prajam-tua-prachachon-input
  label="เลขประจำตัวประชาชน (National ID)"
></lily-prathet-thai-lek-prajam-tua-prachachon-input>
```

## Format

Thirteen digits: category, office, serial, Modulus-11 check digit, disambiguators.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/prathet-thai-lek-prajam-tua-prachachon-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Thailand
