# PeruDocumentoNacionalDeIdentidadView

A headless read-only display of Peru's Documento Nacional de Identidad (DNI).

- Element: `<lily-peru-documento-nacional-de-identidad-view>`

## Usage

From the Storybook story, `components/peru-documento-nacional-de-identidad-view.stories.ts`.

```html
<lily-peru-documento-nacional-de-identidad-view
  label="Documento Nacional de Identidad (DNI)"
  value="10117410-2"
></lily-peru-documento-nacional-de-identidad-view>
```

## Format

Eight digits, the Código Único de Identificación (CUI), often followed by a hyphen and a check character (10117410-2). The check character is a digit or a letter: multiply the eight digits by the weights 3, 2, 7, 6, 5, 4, 3, 2, sum them and take the remainder modulo 11, r; the digit is "65432110987"[r] and the letter "KJIHGFEDCBA"[r], and either is accepted.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/peru-documento-nacional-de-identidad-view/index.md` (canonical contract)
- https://es.wikipedia.org/wiki/Documento_Nacional_de_Identidad_(Per%C3%BA)
