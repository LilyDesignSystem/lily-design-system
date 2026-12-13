# ColombiaCedulaDeCiudadaniaInput

A headless input for entering Colombia's Cedula de Ciudadania Number.

- Element: `<lily-colombia-cedula-de-ciudadania-input>`

## Usage

From the Storybook story, `components/colombia-cedula-de-ciudadania-input.stories.ts`.

```html
<lily-colombia-cedula-de-ciudadania-input
  label="Cedula de Ciudadania Number"
></lily-colombia-cedula-de-ciudadania-input>
```

## Format

Six to ten digits, usually written with dots as thousands separators (1.020.304.050). Newer cards carry the ten-digit Número Único de Identificación Personal (NUIP). There is no check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/colombia-cedula-de-ciudadania-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Colombia
