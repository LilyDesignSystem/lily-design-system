# MexicoClaveUnicaDeRegistroDePoblacionView

A headless read-only display of Mexico's Clave Única de Registro de Población (CURP).

- Element: `<lily-mexico-clave-unica-de-registro-de-poblacion-view>`

## Usage

From the Storybook story, `components/mexico-clave-unica-de-registro-de-poblacion-view.stories.ts`.

```html
<lily-mexico-clave-unica-de-registro-de-poblacion-view
  label="Clave Única de Registro de Población (CURP)"
  value="XAXX010101HNEXXXA4"
></lily-mexico-clave-unica-de-registro-de-poblacion-view>
```

## Format

Eighteen-character alphanumeric code built from name, date of birth, sex, and state of birth: first letter of the first surname plus its first internal vowel; first letter of the second surname (or X if none); first letter of the given name; six-digit date of birth (YYMMDD); H or M for sex (X for non-binary); a two-letter state code (NE for those born abroad); a consonant from each surname and the given name; then two further disambiguating characters. No trailing check digit.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/mexico-clave-unica-de-registro-de-poblacion-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Unique_Population_Registry_Code
