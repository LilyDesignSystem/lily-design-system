# RepublicaDominicanaCedulaDeIdentidadYElectoralView

A headless read-only display of the Dominican Republic's Cédula de Identidad y Electoral.

- Element: `<lily-republica-dominicana-cedula-de-identidad-y-electoral-view>`

## Usage

From the Storybook story, `components/republica-dominicana-cedula-de-identidad-y-electoral-view.stories.ts`.

```html
<lily-republica-dominicana-cedula-de-identidad-y-electoral-view
  label="Cédula de Identidad y Electoral"
  value="001-1391820-5"
></lily-republica-dominicana-cedula-de-identidad-y-electoral-view>
```

## Format

Eleven digits, usually written 3-7-1 (001-1391820-5): a three-digit issuing office, a seven-digit sequence and a check digit computed with the Luhn algorithm over all eleven digits. A few early numbers fail the check and are still valid, so treat a Luhn failure as a warning, not a rejection.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/republica-dominicana-cedula-de-identidad-y-electoral-view/index.md` (canonical contract)
- https://es.wikipedia.org/wiki/Junta_Central_Electoral_(Rep%C3%BAblica_Dominicana)
