# ColombiaCedulaDeCiudadaniaView

A headless read-only display of Colombia's Cedula de Ciudadania Number.

- Element: `<lily-colombia-cedula-de-ciudadania-view>`

## Usage

From the Storybook story, `components/colombia-cedula-de-ciudadania-view.stories.ts`.

```html
<lily-colombia-cedula-de-ciudadania-view
  label="Cedula de Ciudadania Number"
  value="1.020.304.050"
></lily-colombia-cedula-de-ciudadania-view>
```

## Format

Six to ten digits, usually written with dots as thousands separators (1.020.304.050). Newer cards carry the ten-digit Número Único de Identificación Personal (NUIP). There is no check digit.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/colombia-cedula-de-ciudadania-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Colombia
