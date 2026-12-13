# NigeriaNationalIdentificationNumberView

A headless read-only display of Nigeria's National Identification Number (NIN).

- Element: `<lily-nigeria-national-identification-number-view>`

## Usage

From the Storybook story, `components/nigeria-national-identification-number-view.stories.ts`.

```html
<lily-nigeria-national-identification-number-view
  label="National Identification Number (NIN)"
  value="12345678901"
></lily-nigeria-national-identification-number-view>
```

## Format

Eleven digits issued by the National Identity Management Commission (NIMC). No check-digit algorithm is published, so only the length and digits can be checked.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/nigeria-national-identification-number-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Nigeria
