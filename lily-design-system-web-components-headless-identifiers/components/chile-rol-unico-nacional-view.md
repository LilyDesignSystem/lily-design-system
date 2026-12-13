# ChileRolUnicoNacionalView

A headless read-only display of Chile's Rol Único Nacional (RUN).

- Element: `<lily-chile-rol-unico-nacional-view>`

## Usage

From the Storybook story, `components/chile-rol-unico-nacional-view.stories.ts`.

```html
<lily-chile-rol-unico-nacional-view
  label="Rol Único Nacional (RUN)"
  value="12345678-K"
></lily-chile-rol-unico-nacional-view>
```

## Format

7-8 digits plus a Modulus-11 check character (0-9 or K).

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/chile-rol-unico-nacional-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Chile
