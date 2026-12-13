# PortugalPassaporteView

A headless read-only display of Portugal's Passaporte.

- Element: `<lily-portugal-passaporte-view>`

## Usage

From the Storybook story, `components/portugal-passaporte-view.stories.ts`.

```html
<lily-portugal-passaporte-view
  label="Passaporte"
  value="N123456"
></lily-portugal-passaporte-view>
```

## Format

1 letter [A-Z] and 6 digits [0-9].

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/portugal-passaporte-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Portuguese_passport
