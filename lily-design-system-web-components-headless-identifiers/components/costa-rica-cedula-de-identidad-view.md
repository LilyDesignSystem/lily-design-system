# CostaRicaCedulaDeIdentidadView

A headless read-only display of Costa Rica's Cédula de Identidad.

- Element: `<lily-costa-rica-cedula-de-identidad-view>`

## Usage

From the Storybook story, `components/costa-rica-cedula-de-identidad-view.stories.ts`.

```html
<lily-costa-rica-cedula-de-identidad-view
  label="Cédula de Identidad"
  value="1-0613-0584"
></lily-costa-rica-cedula-de-identidad-view>
```

## Format

A province digit, a volume (tomo) of up to four digits and an entry (asiento) of up to four digits, written P-TTTT-AAAA (1-0613-0584) and often stored as nine or ten digits with the leading zeroes padded. It has no check digit, so only the parts and their lengths can be checked.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/costa-rica-cedula-de-identidad-view/index.md` (canonical contract)
- https://es.wikipedia.org/wiki/C%C3%A9dula_de_identidad_(Costa_Rica)
