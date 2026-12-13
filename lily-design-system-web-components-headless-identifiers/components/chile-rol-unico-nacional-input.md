# ChileRolUnicoNacionalInput

A headless input for entering Chile's Rol Único Nacional (RUN).

- Element: `<lily-chile-rol-unico-nacional-input>`

## Usage

From the Storybook story, `components/chile-rol-unico-nacional-input.stories.ts`.

```html
<lily-chile-rol-unico-nacional-input
  label="Rol Único Nacional (RUN)"
></lily-chile-rol-unico-nacional-input>
```

## Format

7-8 digits plus a Modulus-11 check character (0-9 or K).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/chile-rol-unico-nacional-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Chile
