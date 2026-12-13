# EcuadorCedulaDeIdentidadInput

A headless input for entering Ecuador's Cedula de Identidad Number.

- Element: `<lily-ecuador-cedula-de-identidad-input>`

## Usage

From the Storybook story, `components/ecuador-cedula-de-identidad-input.stories.ts`.

```html
<lily-ecuador-cedula-de-identidad-input
  label="Cedula de Identidad Number"
></lily-ecuador-cedula-de-identidad-input>
```

## Format

Ten digits: a two-digit province code (01 to 24, or 30 for those born abroad), a third digit below 6 for a natural person, six more digits, and a check digit. The first nine digits are multiplied alternately by 2 and 1 (starting with 2), subtracting 9 from any product above 9, and the check digit brings the sum to the next multiple of 10.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/ecuador-cedula-de-identidad-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Ecuador
