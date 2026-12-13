# VietNamCanCuocCongDanInput

A headless input for entering Viet Nam's Citizen Identification Number (CCCD).

- Element: `<lily-viet-nam-can-cuoc-cong-dan-input>`

## Usage

From the Storybook story, `components/viet-nam-can-cuoc-cong-dan-input.stories.ts`.

```html
<lily-viet-nam-can-cuoc-cong-dan-input
  label="Citizen Identification Number (CCCD)"
></lily-viet-nam-can-cuoc-cong-dan-input>
```

## Format

Twelve digits: a three-digit code for the province or country of registration, one digit for gender and century of birth (0 male and 1 female for the 1900s, 2 male and 3 female for the 2000s, and so on in pairs), the last two digits of the year of birth, and six random digits. There is no published check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/viet-nam-can-cuoc-cong-dan-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Viet Nam
