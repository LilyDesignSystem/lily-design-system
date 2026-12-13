# Resizable

A focusable `<div role="region">` that the user can resize by dragging. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). No internal resize logic — the consumer applies CSS `resize` and `overflow` based on `data-resize`.

- Element: `<lily-resizable>`

## Usage

From the Storybook story, `components/resizable.stories.ts`.

```html
<lily-resizable
  label="Resizable panel"
  direction="both"
  ><p>Resizable panel content.</p></lily-resizable
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `direction` — "both" | "horizontal" | "vertical", default "both". Exposed as data-resize.

## References

- `components/resizable/index.md` (canonical contract)
- WAI-ARIA Window Splitter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
