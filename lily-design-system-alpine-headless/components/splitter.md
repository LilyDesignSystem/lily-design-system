# Splitter

A draggable divider for resizing adjacent panels.

- HTML tag: `<div>`
- CSS class: `splitter`

## Markup

The markup to copy, as the package ships it.

```html
<div x-data="lilySplitter(50, 'vertical')">
  <!-- Consumer provides the first pane -->
  <div
    class="splitter"
    aria-label=""
    x-bind="separator"
  ></div>
  <!-- Consumer provides the second pane -->
</div>
```

## Keyboard

Left/Right (side by side) or Up/Down (stacked) move it, Shift moves ten, Home/End jump, Enter collapses or restores. Drag with a pointer.

A held Enter key changes the position once per press. Set `aria-disabled="true"` on the separator to block keyboard and pointer resizing. Listen for `lily:change` while moving and `lily:commit` for the settled position.

## Options

`lilySplitter(value, orientation, min, max, step, unitSize)`: `step` is how far one arrow press moves it. With
`unitSize`, the pixels in one unit of the value, `--splitter-position` is in pixels instead of a percentage, for a panel
of a fixed width (tasks.md P85-T9).

## Accessibility

role="separator" with aria-label, aria-orientation and aria-valuenow/min/max as a percentage; tabindex 0

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
