# EspanaTarjetaSanitariaIndividualInput

A headless input for entering an España Tarjeta Sanitaria Individual (TSI) unique national healthcare identifier, also known as CIP-SNS.

- Element: `<lily-espana-tarjeta-sanitaria-individual-input>`

## Usage

From the Storybook story, `components/espana-tarjeta-sanitaria-individual-input.stories.ts`.

```html
<lily-espana-tarjeta-sanitaria-individual-input
  label="Tarjeta Sanitaria Individual"
></lily-espana-tarjeta-sanitaria-individual-input>
```

## Format

no fixed national format is standardised; the identifier is issued by the consumer's regional health service.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/espana-tarjeta-sanitaria-individual-input/index.md` (canonical contract)
