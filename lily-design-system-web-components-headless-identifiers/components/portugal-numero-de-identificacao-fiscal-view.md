# PortugalNumeroDeIdentificacaoFiscalView

A headless read-only display of Portugal's Número de Identificação Fiscal (NIF).

- Element: `<lily-portugal-numero-de-identificacao-fiscal-view>`

## Usage

From the Storybook story, `components/portugal-numero-de-identificacao-fiscal-view.stories.ts`.

```html
<lily-portugal-numero-de-identificacao-fiscal-view
  label="Número de Identificação Fiscal (NIF)"
  value="123456789"
></lily-portugal-numero-de-identificacao-fiscal-view>
```

## Format

9 digits; the leading digit(s) encode the kind of taxpayer (1-3 personal, 45 non-resident citizen, 5 legal person, etc.).

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/portugal-numero-de-identificacao-fiscal-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Personal_identification_number_(Portugal)
