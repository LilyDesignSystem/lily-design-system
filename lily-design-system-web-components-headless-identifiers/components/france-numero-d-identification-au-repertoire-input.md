# FranceNumeroDIdentificationAuRepertoireInput

A headless input for entering a France numéro d'identification au répertoire (NIR) unique national healthcare identifier.

- Element: `<lily-france-numero-d-identification-au-repertoire-input>`

## Usage

From the Storybook story, `components/france-numero-d-identification-au-repertoire-input.stories.ts`.

```html
<lily-france-numero-d-identification-au-repertoire-input
  label="Numéro d'Identification au Répertoire"
></lily-france-numero-d-identification-au-repertoire-input>
```

## Format

13 digits plus a 2-digit key, formatted X XX XX XX XXX XXX XX (sex, birth year, birth month, department, commune, order number, key).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/france-numero-d-identification-au-repertoire-input/index.md` (canonical contract)
- https://www.ameli.fr/assure/droits-demarches/principes/numero-securite-sociale
