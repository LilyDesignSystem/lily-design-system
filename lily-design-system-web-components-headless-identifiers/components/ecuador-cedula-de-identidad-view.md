# EcuadorCedulaDeIdentidadView

A headless read-only display of Ecuador's Cedula de Identidad Number.

- Element: `<lily-ecuador-cedula-de-identidad-view>`

## Usage

From the Storybook story, `components/ecuador-cedula-de-identidad-view.stories.ts`.

```html
<lily-ecuador-cedula-de-identidad-view
  label="Cedula de Identidad Number"
  value="1710034065"
></lily-ecuador-cedula-de-identidad-view>
```

## Format

Ten digits: a two-digit province code (01 to 24, or 30 for those born abroad), a third digit below 6 for a natural person, six more digits, and a check digit. The first nine digits are multiplied alternately by 2 and 1 (starting with 2), subtracting 9 from any product above 9, and the check digit brings the sum to the next multiple of 10.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/ecuador-cedula-de-identidad-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Ecuador
