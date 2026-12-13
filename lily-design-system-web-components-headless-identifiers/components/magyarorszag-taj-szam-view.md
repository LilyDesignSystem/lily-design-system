# MagyarorszagTajSzamView

A headless read-only display of Hungary's Társadalombiztosítási Azonosító Jel (TAJ).

- Element: `<lily-magyarorszag-taj-szam-view>`

## Usage

From the Storybook story, `components/magyarorszag-taj-szam-view.stories.ts`.

```html
<lily-magyarorszag-taj-szam-view
  label="Társadalombiztosítási Azonosító Jel (TAJ)"
  value="123 456 789"
></lily-magyarorszag-taj-szam-view>
```

## Format

Nine digits, SSS SSS SSK. The ninth digit is a check digit from alternating weights 3 and 7 over the first eight, Modulus 10.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/magyarorszag-taj-szam-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Hungary
