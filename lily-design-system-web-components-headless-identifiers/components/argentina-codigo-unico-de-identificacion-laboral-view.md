# ArgentinaCodigoUnicoDeIdentificacionLaboralView

A headless read-only display of Argentina's Código Único de Identificación Laboral (CUIL).

- Element: `<lily-argentina-codigo-unico-de-identificacion-laboral-view>`

## Usage

From the Storybook story, `components/argentina-codigo-unico-de-identificacion-laboral-view.stories.ts`.

```html
<lily-argentina-codigo-unico-de-identificacion-laboral-view
  label="Código Único de Identificación Laboral (CUIL)"
  value="20-12345678-9"
></lily-argentina-codigo-unico-de-identificacion-laboral-view>
```

## Format

XX-NNNNNNNN-X: prefix, 8-digit DNI, Modulus-11 check digit.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/argentina-codigo-unico-de-identificacion-laboral-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/CUIT
