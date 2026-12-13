# EmptyState

A `<div>` for "nothing here yet" content. The custom element stands in for the div directly (applySelfClassName, pattern 2). The heading, text and action are consumer-supplied children; no icon is rendered. When `label` is given the root becomes a labelled group. It is deliberately NOT a live region (contrast InfoState's role="status").

- Element: `<lily-empty-state>`

## Usage

From the Storybook story, `components/empty-state.stories.ts`.

```html
<lily-empty-state label="No projects"
  ><h2>No projects yet</h2>
  <p>Create one to get started.</p></lily-empty-state
>
```

## Attributes

- `label` — optional. Adds role="group" and aria-label.
- `...rest` — stay on the host (which is the root).

## References

- `components/empty-state/index.md` (canonical contract)
