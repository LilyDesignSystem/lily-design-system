# ToolBar

A `<div role="toolbar">` horizontal bar of tool actions, with roving-focus arrow-key navigation between its enabled focusable children. No native element behaviour is worth deferring to for a plain `<div>`, so the custom element instance itself stands in for the wrapper (see lib/dom-utils.applySelfClassName).

- Element: `<lily-tool-bar>`

## Usage

From the Storybook story, `components/tool-bar.stories.ts`.

```html
<lily-tool-bar label="Text formatting"
  ><lily-tool-bar-button>Bold</lily-tool-bar-button
  ><lily-tool-bar-button>Italic</lily-tool-bar-button
  ><lily-tool-bar-button>Underline</lily-tool-bar-button
  ><lily-tool-bar-button disabled>Strikethrough</lily-tool-bar-button></lily-tool-bar
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the toolbar, via aria-label.

Keyboard (the shared attachToolbar in lib/widget-keys; the toolbar contract holds every port to it):

- `ArrowRight` — focus the next enabled item, wrapping to the first; ArrowLeft in right-to-left.
- `ArrowLeft` — focus the previous enabled item, wrapping to the last; ArrowRight in right-to-left.
- ArrowDown / ArrowUp instead, with aria-orientation="vertical".
- `Home` — focus the first item.
- `End` — focus the last item.
- One item at a time is the tab stop, and it follows focus.

## References

- `components/tool-bar/index.md` (canonical contract)
- WAI-ARIA Toolbar Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/
