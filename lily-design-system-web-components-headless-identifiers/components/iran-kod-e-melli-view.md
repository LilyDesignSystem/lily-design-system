# IranKodEMelliView

A headless read-only display of Iran's National Code (Kod-e Melli).

- Element: `<lily-iran-kod-e-melli-view>`

## Usage

From the Storybook story, `components/iran-kod-e-melli-view.stories.ts`.

```html
<lily-iran-kod-e-melli-view
  label="National Code (Kod-e Melli)"
  value="0084575948"
></lily-iran-kod-e-melli-view>
```

## Format

Ten digits whose last digit is a check digit. The first nine digits are multiplied by 10,9,8,7,6,5,4,3,2 and summed; with r the sum's Modulus-11 remainder, the check digit is r when r is less than 2, otherwise 11 minus r. A number whose ten digits are all the same is never valid.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/iran-kod-e-melli-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Iran
