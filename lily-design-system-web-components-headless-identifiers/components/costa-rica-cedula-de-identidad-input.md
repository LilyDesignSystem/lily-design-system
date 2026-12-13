# CostaRicaCedulaDeIdentidadInput

A headless input for entering Costa Rica's Cédula de Identidad.

- Element: `<lily-costa-rica-cedula-de-identidad-input>`

## Usage

From the Storybook story, `components/costa-rica-cedula-de-identidad-input.stories.ts`.

```html
<lily-costa-rica-cedula-de-identidad-input
  label="Cédula de Identidad"
></lily-costa-rica-cedula-de-identidad-input>
```

## Format

A province digit, a volume (tomo) of up to four digits and an entry (asiento) of up to four digits, written P-TTTT-AAAA (1-0613-0584) and often stored as nine or ten digits with the leading zeroes padded. It has no check digit, so only the parts and their lengths can be checked.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/costa-rica-cedula-de-identidad-input/index.md` (canonical contract)
- https://es.wikipedia.org/wiki/C%C3%A9dula_de_identidad_(Costa_Rica)
