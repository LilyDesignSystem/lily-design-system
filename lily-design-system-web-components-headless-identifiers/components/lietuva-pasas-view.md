# LietuvaPasasView

A headless read-only display of Lithuania's Pasas (passport).

- Element: `<lily-lietuva-pasas-view>`

## Usage

From the Storybook story, `components/lietuva-pasas-view.stories.ts`.

```html
<lily-lietuva-pasas-view
  label="Pasas (Passport Number)"
  value="12345678"
></lily-lietuva-pasas-view>
```

## Format

8-digit passport or identity card number.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/lietuva-pasas-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Lithuanian_passport
