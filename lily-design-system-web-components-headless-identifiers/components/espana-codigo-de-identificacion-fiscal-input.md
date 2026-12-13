# EspanaCodigoDeIdentificacionFiscalInput

A headless input for entering Spain's Código de Identificación Fiscal (CIF).

- Element: `<lily-espana-codigo-de-identificacion-fiscal-input>`

## Usage

From the Storybook story, `components/espana-codigo-de-identificacion-fiscal-input.stories.ts`.

```html
<lily-espana-codigo-de-identificacion-fiscal-input
  label="Código de Identificación Fiscal"
></lily-espana-codigo-de-identificacion-fiscal-input>
```

## Format

9 characters: 8 numbers and a control letter (the letters I, Ñ, O, and U are not used).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/espana-codigo-de-identificacion-fiscal-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/VAT_identification_number#Spain
