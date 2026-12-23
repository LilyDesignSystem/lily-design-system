# SplitView

A two-panel resizable layout container with a draggable divider between them.

## Implementation Notes

- Headless: no CSS
- Renders `<section class="split-view-primary">`, divider, and `<section class="split-view-secondary">`
- Default divider is a `<div role="separator">` with full ARIA wiring; consumers can override via the `divider` slot
- Orientation and split position exposed via `data-orientation` / `data-split-percent`

## Props

- `label`: string (**required**) — aria-label for the container
- `orientation`: `"horizontal" | "vertical"` (default `"horizontal"`)
- `splitPercent`: number 0–100 (default `50`). Use `v-model:split-percent` to follow the position.

## Slots

- `primary` (**required**) — first panel content
- `secondary` (**required**) — second panel content
- `divider` (optional) — custom divider content; replaces the default separator

## Usage

```vue
<SplitView label="Editor" orientation="horizontal" :split-percent="60">
    <template #primary>
        <p>Document</p>
    </template>
    <template #secondary>
        <p>Preview</p>
    </template>
</SplitView>
```

## Keyboard and pointer behavior

Drag the divider or move it with the arrow keys along its axis. Home and End move to the bounds. Enter collapses or restores the primary panel. The default divider uses the group label and points to the primary section with `aria-controls`.

A nested split view has independent controls. A Splitter in the divider slot supplies its own step and orientation.

## ARIA

- Default divider: `role="separator"`, `aria-orientation`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `tabindex="0"`
- Container has `aria-label`

## When to Use

- For two side-by-side panels that the user may resize
- For an editor + preview, or list + detail layout

## When Not to Use

- For three or more panels — compose multiple `SplitView`s

## Headless

Renders semantic HTML and ARIA only. Use the reported percentage to size the panels in your layout.

## Testing

- Verify root `split-view` class and `aria-label`
- Verify primary and secondary slots are rendered
- Verify default divider has `role="separator"` with correct ARIA values
- Verify the `divider` slot overrides the default

## References

- [Adobe Spectrum — Split View](https://spectrum.adobe.com/page/split-view/)
- [WAI-ARIA Window Splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/)
