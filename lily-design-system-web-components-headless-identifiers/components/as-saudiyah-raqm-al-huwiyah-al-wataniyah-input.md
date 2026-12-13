# AsSaudiyahRaqmAlHuwiyahAlWataniyahInput

A headless input for entering Saudi Arabia's National Identification Number.

- Element: `<lily-as-saudiyah-raqm-al-huwiyah-al-wataniyah-input>`

## Usage

From the Storybook story, `components/as-saudiyah-raqm-al-huwiyah-al-wataniyah-input.stories.ts`.

```html
<lily-as-saudiyah-raqm-al-huwiyah-al-wataniyah-input
  label="National Identification Number"
></lily-as-saudiyah-raqm-al-huwiyah-al-wataniyah-input>
```

## Format

Ten digits. The first digit is 1 for a Saudi citizen and 2 for a resident (the iqama number), and the last digit is a check digit under the Luhn algorithm: counting from the right, every second digit is doubled (subtracting 9 when the result exceeds 9), and the total must be a multiple of 10.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/as-saudiyah-raqm-al-huwiyah-al-wataniyah-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Saudi Arabia
