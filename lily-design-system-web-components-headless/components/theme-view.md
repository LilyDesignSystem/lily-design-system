# ThemeView

A read-only display of the current theme. Wraps a real `<span>`. Pairs with ThemeSelect (already in this catalog) in an Input/View pattern.

- Element: `<lily-theme-view>`

## Usage

From the Storybook story, `components/theme-view.stories.ts`.

```html
<lily-theme-view
  label="Current theme"
  value="dark"
></lily-theme-view>
```

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — REQUIRED. The current theme name, rendered as text content.

## References

- `components/theme-view/index.md` (canonical contract)
- WAI-ARIA Accessible Name: https://www.w3.org/TR/accname-1.2/
