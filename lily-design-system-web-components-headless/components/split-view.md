# SplitView

A two-panel resizable layout container with a draggable divider between them. No native element behaviour is worth deferring to for the plain `<div>` container, so the custom element instance itself stands in for the wrapper (see lib/dom-utils.applySelfClassName). The primary and secondary panel content, and an optional custom divider, are light-DOM children marked `slot="primary"` / `slot="secondary"` / `slot="divider"` — this catalog's light-DOM stand-in for a real `<slot>` (see feature-photo.ts for the same technique).

- Element: `<lily-split-view>`

## Usage

From the Storybook story, `components/split-view.stories.ts`.

```html
<lily-split-view
  label="Files and editor"
  orientation="horizontal"
  split-percent="30"
  ><div slot="primary">File browser</div>
  <div slot="secondary">Editor</div></lily-split-view
>
```

## Attributes

- `label` — REQUIRED. aria-label for the container.
- `orientation` — "horizontal" | "vertical", default "horizontal".
- `split-percent` — number 0-100 as a string, default "50".

## Usage notes

Changing the label or reconnecting the element preserves the resized position. Set `split-percent` to move the default divider from code.

When no `slot="divider"` child is supplied, a default `<div class="split-view-divider" role="separator" …>` is rendered between the two panels. The default separator uses the group label and points to the primary panel with `aria-controls`. Keyboard and pointer changes update `data-split-percent` on the group and `--splitter-position` on the separator. The application styles the panels. Supply an accessible name on a custom divider.

## References

- `components/split-view/index.md` (canonical contract)
- WAI-ARIA Window Splitter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
