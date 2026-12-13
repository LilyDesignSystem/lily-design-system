# FranceNumeroDIdentificationAuRepertoireView

A headless read-only display of a France numéro d'identification au répertoire (NIR) unique national healthcare identifier.

- Element: `<lily-france-numero-d-identification-au-repertoire-view>`

## Usage

From the Storybook story, `components/france-numero-d-identification-au-repertoire-view.stories.ts`.

```html
<lily-france-numero-d-identification-au-repertoire-view
  label="Numéro d'Identification au Répertoire"
  value="1 85 05 75 116 001 23"
></lily-france-numero-d-identification-au-repertoire-view>
```

## Format

13 digits plus a 2-digit key, formatted X XX XX XX XXX XXX XX (sex, birth year, birth month, department, commune, order number, key).

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/france-numero-d-identification-au-repertoire-view/index.md` (canonical contract)
- https://www.ameli.fr/assure/droits-demarches/principes/numero-securite-sociale
