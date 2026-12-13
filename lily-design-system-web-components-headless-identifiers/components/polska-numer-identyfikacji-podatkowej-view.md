# PolskaNumerIdentyfikacjiPodatkowejView

A headless read-only display of Poland's Numer Identyfikacji Podatkowej (NIP).

- Element: `<lily-polska-numer-identyfikacji-podatkowej-view>`

## Usage

From the Storybook story, `components/polska-numer-identyfikacji-podatkowej-view.stories.ts`.

```html
<lily-polska-numer-identyfikacji-podatkowej-view
  label="Numer Identyfikacji Podatkowej (NIP)"
  value="1234563218"
></lily-polska-numer-identyfikacji-podatkowej-view>
```

## Format

10 numeric digits used for tax identification.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/polska-numer-identyfikacji-podatkowej-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Poland
