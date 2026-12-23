# Tooltip

A tooltip gives a short description of a control. Give the control its own accessible name and point its `aria-describedby` at the tooltip's `id`.

## Usage

```tsx
<>
  <Button
    id="save-draft"
    aria-describedby="draft-help"
  >
    Save draft
  </Button>
  <Tooltip
    id="draft-help"
    triggerId="save-draft"
    label="Only you can see this draft."
  />
</>
```

## Props

- `label` (required string) supplies the description.
- `id` identifies the tooltip for `aria-describedby`. Use a unique ID for each instance.
- `triggerId` identifies the control in the tooltip's document or shadow root. The tooltip resolves it again after each render, including when React replaces the control.
- `trigger` accepts an element and takes precedence over `triggerId`. Use a callback ref held in state for a control that mounts independently.
- `visible` defaults to false and controls visibility when neither trigger is supplied. In this mode the caller handles dismissal.
- Additional HTML attributes go on the tooltip div.

## Keyboard and pointer behavior

With a trigger, keyboard focus or pointer hover opens the tooltip. Escape dismisses it and leaves focus on the control. The pointer can move onto the tooltip to read it. A touch tap activates the control.

The panel stays mounted with `role="tooltip"` so the description remains available by ID. Keep interactive content outside the tooltip.

## References

- [WAI-ARIA Tooltip Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/)
- [MDN aria-describedby](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-describedby)
