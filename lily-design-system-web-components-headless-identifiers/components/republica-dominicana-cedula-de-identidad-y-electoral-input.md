# RepublicaDominicanaCedulaDeIdentidadYElectoralInput

A headless input for entering the Dominican Republic's Cédula de Identidad y Electoral.

- Element: `<lily-republica-dominicana-cedula-de-identidad-y-electoral-input>`

## Usage

From the Storybook story, `components/republica-dominicana-cedula-de-identidad-y-electoral-input.stories.ts`.

```html
<lily-republica-dominicana-cedula-de-identidad-y-electoral-input
  label="Cédula de Identidad y Electoral"
></lily-republica-dominicana-cedula-de-identidad-y-electoral-input>
```

## Format

Eleven digits, usually written 3-7-1 (001-1391820-5): a three-digit issuing office, a seven-digit sequence and a check digit computed with the Luhn algorithm over all eleven digits. A few early numbers fail the check and are still valid, so treat a Luhn failure as a warning, not a rejection.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/republica-dominicana-cedula-de-identidad-y-electoral-input/index.md` (canonical contract)
- https://es.wikipedia.org/wiki/Junta_Central_Electoral_(Rep%C3%BAblica_Dominicana)
