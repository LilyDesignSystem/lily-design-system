# PortugalNumeroDeIdentificacaoFiscalInput

A headless input for entering Portugal's Número de Identificação Fiscal (NIF).

- Element: `<lily-portugal-numero-de-identificacao-fiscal-input>`

## Usage

From the Storybook story, `components/portugal-numero-de-identificacao-fiscal-input.stories.ts`.

```html
<lily-portugal-numero-de-identificacao-fiscal-input
  label="Número de Identificação Fiscal (NIF)"
></lily-portugal-numero-de-identificacao-fiscal-input>
```

## Format

9 digits; the leading digit(s) encode the kind of taxpayer (1-3 personal, 45 non-resident citizen, 5 legal person, etc.).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/portugal-numero-de-identificacao-fiscal-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Personal_identification_number_(Portugal)
