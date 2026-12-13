# LuxembourgMatriculeView

A headless read-only display of Luxembourg's Numéro d'Identification Nationale (Matricule).

- Element: `<lily-luxembourg-matricule-view>`

## Usage

From the Storybook story, `components/luxembourg-matricule-view.stories.ts`.

```html
<lily-luxembourg-matricule-view
  label="Numéro d'Identification Nationale (Matricule)"
  value="1980010112345"
></lily-luxembourg-matricule-view>
```

## Format

Thirteen digits, YYYYMMDDNNNCC: date of birth, sequence number, a Luhn check digit, then a Verhoeff check digit.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/luxembourg-matricule-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Luxembourg
