# GuatemalaCodigoUnicoDeIdentificacionInput

A headless input for entering Guatemala's Código Único de Identificación (CUI).

- Element: `<lily-guatemala-codigo-unico-de-identificacion-input>`

## Usage

From the Storybook story, `components/guatemala-codigo-unico-de-identificacion-input.stories.ts`.

```html
<lily-guatemala-codigo-unico-de-identificacion-input
  label="Código Único de Identificación (CUI)"
></lily-guatemala-codigo-unico-de-identificacion-input>
```

## Format

Thirteen digits, written 4-5-4 on the DPI card: eight assigned in sequence, one check digit, then two for the department and two for the municipality of birth (RENAP). RENAP does not publish the check-digit formula; open-source validators use weights 2 to 9 over the first eight digits, modulo 11, but that is not confirmed by the registry.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/guatemala-codigo-unico-de-identificacion-input/index.md` (canonical contract)
- https://www.renap.gob.gt/sites/default/files/boletines-publicaciones/inforenap_163_-_08042021_-_que_es_el_cui.pdf
