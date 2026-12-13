# IndonesiaNomorIndukKependudukanView

A headless read-only display of Indonesia's Nomor Induk Kependudukan (NIK).

- Element: `<lily-indonesia-nomor-induk-kependudukan-view>`

## Usage

From the Storybook story, `components/indonesia-nomor-induk-kependudukan-view.stories.ts`.

```html
<lily-indonesia-nomor-induk-kependudukan-view
  label="Nomor Induk Kependudukan (NIK)"
  value="3171012501990001"
></lily-indonesia-nomor-induk-kependudukan-view>
```

## Format

Sixteen digits: region, date of birth (+40 to day for females), serial. No check digit.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/indonesia-nomor-induk-kependudukan-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Indonesia
