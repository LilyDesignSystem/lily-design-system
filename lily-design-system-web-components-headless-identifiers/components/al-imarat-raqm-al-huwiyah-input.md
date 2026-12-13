# AlImaratRaqmAlHuwiyahInput

A headless input for entering the United Arab Emirates' Emirates ID number.

- Element: `<lily-al-imarat-raqm-al-huwiyah-input>`

## Usage

From the Storybook story, `components/al-imarat-raqm-al-huwiyah-input.stories.ts`.

```html
<lily-al-imarat-raqm-al-huwiyah-input
  label="Emirates ID number"
></lily-al-imarat-raqm-al-huwiyah-input>
```

## Format

Fifteen digits, written 784-YYYY-NNNNNNN-C: 784 (the country's ISO numeric code), four digits that are usually but not always the year of birth, a seven-digit serial and a check digit. Vendors document a Luhn check over the fifteen digits; the issuer does not publish it, so treat a failure as a warning.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/al-imarat-raqm-al-huwiyah-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Emirates_ID
