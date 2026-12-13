# OverlayContainer

A full-viewport overlay backdrop for modals and sheets. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). No visual styling — the consumer provides the scrim background, blur, and positioning; the modal child carries its own role="dialog"/aria-modal, not this container.

- Element: `<lily-overlay-container>`

## Usage

From the Storybook story, `components/overlay-container.stories.ts`.

```html
<lily-overlay-container
  open
  label="Modal backdrop"
  ><div
    role="dialog"
    aria-modal="true"
  >
    Modal content
  </div></lily-overlay-container
>
```

## Attributes

- `open` — presence-based boolean; bindable. Drives data-open, aria-hidden, and the native `hidden` attribute.
- `label` — optional. Accessible name, via aria-label.

Fires a bubbling, composed "lily-close" CustomEvent when the backdrop itself (not a child) is clicked — the web-component equivalent of the other frameworks' onclick/onClick backdrop-close callback, since a custom element attribute cannot carry a function reference.

## References

- `components/overlay-container/index.md` (canonical contract)
- WAI-ARIA dialog pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
