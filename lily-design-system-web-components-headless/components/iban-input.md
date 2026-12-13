# IbanInput

A headless input for entering an International Bank Account Number (IBAN).

- Element: `<lily-iban-input>`

## Usage

From the Storybook story, `components/iban-input.stories.ts`.

```html
<lily-iban-input label="IBAN"></lily-iban-input>
```

## Format

Up to 34 letters and digits: a two-letter country code, two check digits, then the national account number.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/iban-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/International_Bank_Account_Number
