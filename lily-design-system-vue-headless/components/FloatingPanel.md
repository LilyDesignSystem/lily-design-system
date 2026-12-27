# FloatingPanel

A floating panel is a container that overlays page content, typically used for tooltips, popovers, dropdown menus, or contextual UI. It is shown while `open` is true. The component is headless, so consumers position the panel relative to a trigger element with their own CSS.

## Implementation Notes

- Renders a `<div popover="manual">` with `role="region"`, shown and hidden through the Popover API
- A button with `command="toggle-popover"` (or `popovertarget`) naming the panel's `id` opens and closes it too, and `v-model:open` follows
- Accepts a default slot for panel content
- Extra attributes fall through to the `<div>`

## Props

- `open`: boolean (default: `false`, `v-model:open`) -- whether the panel is shown
- `label`: string (required) -- accessible name for the panel region via `aria-label`
- default slot -- panel content

## Events

- `update:open(open: boolean)` -- the panel opened or closed

## Usage

```vue
<FloatingPanel v-model:open="showPanel" label="Options">
  <p>Panel content</p>
</FloatingPanel>
```

## Keyboard Interactions

None -- this component is a passive container. Consumers should implement focus management and Escape-to-close behavior as needed for their use case.

## ARIA

- `role="region"` -- identifies the panel as a landmark region
- `aria-label="..."` -- provides an accessible name for the region

## References

- WAI-ARIA Practices - Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
