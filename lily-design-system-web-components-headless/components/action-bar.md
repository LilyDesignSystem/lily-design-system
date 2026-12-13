# ActionBar

A contextual action bar that appears when items are selected, showing the selection count and bulk action buttons. A `<div role="toolbar">`; the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element.

- Element: `<lily-action-bar>`

## Usage

From the Storybook story, `components/action-bar.stories.ts`.

```html
<lily-action-bar
  label="Bulk actions"
  selected-count="3"
  selected-count-label="3 selected"
  clear-selection-label="Clear selection"
  ><lily-action-bar-button label="Delete">Delete</lily-action-bar-button></lily-action-bar
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the toolbar, via aria-label.
- `selected-count` — REQUIRED. Count of currently selected items, exposed as data-selected-count for CSS and tests.
- `selected-count-label` — REQUIRED. Pre-formatted, locale-aware count text, rendered in a visible `<span class="action-bar-count">`.
- `clear-selection-label` — optional. When present, renders a clear button with this as its aria-label.

The clear button fires a bubbling, composed "lily-clear-selection" CustomEvent when activated, rather than accepting a JS callback prop — matching this catalog's event-based idiom for every other dismiss/close affordance (Banner's "lily-close", ToggleButton's "lily-change").

## References

- `components/action-bar/index.md` (canonical contract)
- Adobe Spectrum Action Bar: https://spectrum.adobe.com/page/action-bar/
- WAI-ARIA Toolbar Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/
