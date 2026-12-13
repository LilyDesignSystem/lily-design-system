# IslandKennitalaView

A headless read-only display of Iceland's Kennitala.

- Element: `<lily-island-kennitala-view>`

## Usage

From the Storybook story, `components/island-kennitala-view.stories.ts`.

```html
<lily-island-kennitala-view
  label="Kennitala"
  value="1207904929"
></lily-island-kennitala-view>
```

## Format

10 digits where the first 6 are the date of birth (DDMMYY).

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/island-kennitala-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Kennitala
