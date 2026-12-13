# RedAmberGreenView

A headless read-only display of a red/amber/green status. Companion: - A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label. AlbaCommunityHealthIndexView, adjusted for this component's own `value` default of "".

- Element: `<lily-red-amber-green-view>`

## Usage

From the Storybook story, `components/red-amber-green-view.stories.ts`.

```html
<lily-red-amber-green-view
  label="Project status"
  value="green"
></lily-red-amber-green-view>
```

## Attributes

- `label` — REQUIRED. Accessible label for screen readers, via
- A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.
- `value` — the RAG status to display (e.g. "red", "amber", "green"), as text content. Default "".
- `...rest` — spread onto the `<span>`.

## References

- `components/red-amber-green-view/index.md` (canonical contract)
- RAG Status: https://en.wikipedia.org/wiki/Traffic_light_rating_system
