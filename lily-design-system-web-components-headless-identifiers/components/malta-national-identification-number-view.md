# MaltaNationalIdentificationNumberView

A headless read-only display of Malta's national identification number.

- Element: `<lily-malta-national-identification-number-view>`

## Usage

From the Storybook story, `components/malta-national-identification-number-view.stories.ts`.

```html
<lily-malta-national-identification-number-view
  label="National Identification Number"
  value="1234567M"
></lily-malta-national-identification-number-view>
```

## Format

8 characters: 7 digits and a letter (A, B, G, H, L, M, P, or Z) that encodes geographic origin and registration era.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/malta-national-identification-number-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Malta
