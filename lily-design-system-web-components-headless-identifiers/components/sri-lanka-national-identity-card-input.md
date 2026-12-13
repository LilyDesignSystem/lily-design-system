# SriLankaNationalIdentityCardInput

A headless input for entering Sri Lanka's National Identity Card (NIC) number.

- Element: `<lily-sri-lanka-national-identity-card-input>`

## Usage

From the Storybook story, `components/sri-lanka-national-identity-card-input.stories.ts`.

```html
<lily-sri-lanka-national-identity-card-input
  label="National Identity Card (NIC) number"
></lily-sri-lanka-national-identity-card-input>
```

## Format

Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/sri-lanka-national-identity-card-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka)
