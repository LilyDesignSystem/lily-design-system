# Splitter

A draggable divider for resizing adjacent panels. Renders a `<div role="separator">`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. Dragging and arrow-key resizing are the consumer's responsibility (per the canonical contract); this component only owns the static ARIA separator shape and keyboard focusability. The consumer updates aria-valuenow directly on this element (it IS the ARIA-carrying node) as the user drags.

- Element: `<lily-splitter>`

## Usage

From the Storybook story, `components/splitter.stories.ts`.

```html
<lily-splitter
  label="Resize file tree and editor"
  orientation="vertical"
></lily-splitter>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `orientation` — "horizontal" | "vertical", default "vertical".
- `step` — how far one arrow press moves it, default 1; Shift moves ten.
- `unit-size` — pixels per unit: a drag is then relative to where it was pressed, and with 1 the value is in CSS pixels.

## References

- `components/splitter/index.md` (canonical contract)
- WAI-ARIA Window Splitter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
- WAI-ARIA Separator Role: https://www.w3.org/TR/wai-aria-1.2/#separator
