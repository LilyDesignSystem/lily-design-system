# UruguayCedulaDeIdentidadInput

A headless input for entering Uruguay's Cedula de Identidad Number.

- Element: `<lily-uruguay-cedula-de-identidad-input>`

## Usage

From the Storybook story, `components/uruguay-cedula-de-identidad-input.stories.ts`.

```html
<lily-uruguay-cedula-de-identidad-input
  label="Cedula de Identidad Number"
></lily-uruguay-cedula-de-identidad-input>
```

## Format

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/uruguay-cedula-de-identidad-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Uruguay
