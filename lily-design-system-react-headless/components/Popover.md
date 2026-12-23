# Popover

A popover is a UI component that displays contextual information or actions in an overlay that appears near the element that triggered it. The Popover component is a headless `popover="auto"` dialog that the browser's Popover API opens and closes, with proper dialog semantics for accessibility.

Unlike tooltips, popovers can contain rich interactive content such as text, forms, buttons, or other controls. The component supports controlled component usage for the `open` prop, allowing parent components to control visibility. The consumer provides the trigger: `<button command="toggle-popover" commandfor="{id}">` opens it with no script.

## Implementation Notes

- Always renders a `<div popover="auto" role="dialog">`: the native Popover API shows it in the top layer and closes it on Escape or a click outside (light dismiss); `open` follows the element's `toggle` event, with a `hidden` fallback where `showPopover` is missing
- Supports controlled component usage for the `open` prop
- The `label` prop provides the dialog's accessible name via `aria-label`
- Rest props are spread onto the `<div>` element
- The consumer provides the trigger: `command="toggle-popover" commandfor="{id}"` (plus `popovertarget` for older engines)
- Content is provided via the `children` snippet

## Props

- `label`: string (required) -- accessible name for the popover dialog via `aria-label`
- `open`: boolean (default: false) -- controls whether the popover is visible; controlled
- `children`: ReactNode (required) -- the popover content
- `...restProps`: unknown -- additional attributes spread onto the `<div>` element

The panel keeps automatic dismissal enabled when attributes are forwarded. Pass `onChange` to follow the panel’s own toggle events. A forwarded React 19 ref points to the same element.

## Usage

```tsx
import { useState } from "react";
import Popover from "./Popover";

export function MoreInformation() {
  const [showPopover, setShowPopover] = useState(false);
  return (
    <>
      <button onClick={() => setShowPopover(!showPopover)}>Toggle info</button>
      <Popover
        label="Additional information"
        open={showPopover}
        onChange={setShowPopover}
      >
        <p>Here is some contextual information.</p>
        <button onClick={() => setShowPopover(false)}>Close</button>
      </Popover>
    </>
  );
}
```

## Keyboard Interactions

- Escape and outside presses close the native popover. In the hidden fallback, the consumer manages dismissal with `open`.
- Tab follows the page’s normal order. For a modal focus trap, use `Dialog`.

## ARIA

- `role="dialog"` -- identifies the popover as a dialog overlay for assistive technology
- `aria-label="..."` -- provides the accessible name for the dialog

## References

- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog/
- WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog
