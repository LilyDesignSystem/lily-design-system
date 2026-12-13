# Popover

A `<div role="dialog">` anchored near a consumer-supplied trigger element. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) and is itself the popover: popover="auto" role="dialog". The native Popover API puts it in the top layer while open and closes it on Escape and on a click outside it (light dismiss), with no script; a consumer trigger names it by id with command="toggle-popover" commandfor="`<id>`" (or popovertarget="`<id>`").

- Element: `<lily-popover>`

## Usage

From the Storybook story, `components/popover.stories.ts`.

```html
<lily-popover
  label="Additional information"
  open
  ><p>Here is some contextual information.</p></lily-popover
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the dialog, via aria-label.
- `open` — presence-based boolean; bindable. Setting it opens the popover (showPopover); the browser's own toggles (trigger, Escape, light dismiss) write it back, through the element's `toggle` event.
- `id` — give one so a trigger can name it.

Where the Popover API is missing (jsdom, old engines) the host's `hidden` property reflects !open instead, and Escape and focus trapping stay the consumer's, as before.

## References

- `components/popover/index.md` (canonical contract)
- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog/
- MDN Popover API: https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
