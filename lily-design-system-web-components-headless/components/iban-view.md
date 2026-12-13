# IbanView

A headless read-only display of an International Bank Account Number (IBAN).

- Element: `<lily-iban-view>`

## Usage

From the Storybook story, `components/iban-view.stories.ts`.

```html
<lily-iban-view
  label="IBAN"
  value="GB82WEST12345698765432"
></lily-iban-view>
```

## Format

Up to 34 letters and digits: a two-letter country code, two check digits, then the national account number.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/iban-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/International_Bank_Account_Number
