# MisrAlRaqmAlQawmiInput

A headless input for entering Egypt's الرقم القومي (National Number).

- Element: `<lily-misr-al-raqm-al-qawmi-input>`

## Usage

From the Storybook story, `components/misr-al-raqm-al-qawmi-input.stories.ts`.

```html
<lily-misr-al-raqm-al-qawmi-input
  label="الرقم القومي (National Number)"
></lily-misr-al-raqm-al-qawmi-input>
```

## Format

Fourteen digits: century, date of birth, governorate, serial (sex parity), check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/misr-al-raqm-al-qawmi-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Egypt
