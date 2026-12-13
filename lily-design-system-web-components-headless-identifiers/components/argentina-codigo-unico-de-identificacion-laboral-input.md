# ArgentinaCodigoUnicoDeIdentificacionLaboralInput

A headless input for entering Argentina's Código Único de Identificación Laboral (CUIL).

- Element: `<lily-argentina-codigo-unico-de-identificacion-laboral-input>`

## Usage

From the Storybook story, `components/argentina-codigo-unico-de-identificacion-laboral-input.stories.ts`.

```html
<lily-argentina-codigo-unico-de-identificacion-laboral-input
  label="Código Único de Identificación Laboral (CUIL)"
></lily-argentina-codigo-unico-de-identificacion-laboral-input>
```

## Format

XX-NNNNNNNN-X: prefix, 8-digit DNI, Modulus-11 check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/argentina-codigo-unico-de-identificacion-laboral-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/CUIT
