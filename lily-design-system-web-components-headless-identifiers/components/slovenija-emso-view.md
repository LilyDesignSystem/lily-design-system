# SlovenijaEmsoView

A headless read-only display of Slovenia's Enotna Matična Številka Občana (EMŠO).

- Element: `<lily-slovenija-emso-view>`

## Usage

From the Storybook story, `components/slovenija-emso-view.stories.ts`.

```html
<lily-slovenija-emso-view
  label="Enotna Matična Številka Občana (EMŠO)"
  value="0101006500006"
></lily-slovenija-emso-view>
```

## Format

13 digits: the first 7 are the date of birth (DDMMYYY), digits 8-9 the register, 10-12 a sex-and-serial component (000-499 male, 500-999 female), 13 a check digit.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/slovenija-emso-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Unique_Master_Citizen_Number
