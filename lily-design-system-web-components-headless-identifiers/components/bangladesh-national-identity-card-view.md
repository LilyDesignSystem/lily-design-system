# BangladeshNationalIdentityCardView

A headless read-only display of Bangladesh's National ID (NID) number.

- Element: `<lily-bangladesh-national-identity-card-view>`

## Usage

From the Storybook story, `components/bangladesh-national-identity-card-view.stories.ts`.

```html
<lily-bangladesh-national-identity-card-view
  label="National ID (NID) number"
  value="1234567890"
></lily-bangladesh-national-identity-card-view>
```

## Format

Three lengths are in use: 13 digits on the older laminated cards, 17 digits (the 13-digit number with the four-digit year of birth in front) and 10 digits on the smart card since 2016, nine of them random and the last a check digit whose algorithm is not published. Accept all three lengths.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/bangladesh-national-identity-card-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identity_card_(Bangladesh)
