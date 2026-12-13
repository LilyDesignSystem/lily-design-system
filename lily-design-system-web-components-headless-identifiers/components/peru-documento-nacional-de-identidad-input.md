# PeruDocumentoNacionalDeIdentidadInput

A headless input for entering Peru's Documento Nacional de Identidad (DNI).

- Element: `<lily-peru-documento-nacional-de-identidad-input>`

## Usage

From the Storybook story, `components/peru-documento-nacional-de-identidad-input.stories.ts`.

```html
<lily-peru-documento-nacional-de-identidad-input
  label="Documento Nacional de Identidad (DNI)"
></lily-peru-documento-nacional-de-identidad-input>
```

## Format

Eight digits, the Código Único de Identificación (CUI), often followed by a hyphen and a check character (10117410-2). The check character is a digit or a letter: multiply the eight digits by the weights 3, 2, 7, 6, 5, 4, 3, 2, sum them and take the remainder modulo 11, r; the digit is "65432110987"[r] and the letter "KJIHGFEDCBA"[r], and either is accepted.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/peru-documento-nacional-de-identidad-input/index.md` (canonical contract)
- https://es.wikipedia.org/wiki/Documento_Nacional_de_Identidad_(Per%C3%BA)
