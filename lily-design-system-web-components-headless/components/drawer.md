# Drawer

A panel that slides in from an edge of the viewport. It is modal (tasks.md P18-T6): the host `<lily-drawer>` wraps a native `<dialog class="drawer">` (the lily-dialog pattern), opened with showModal() while the host has `open`. The browser then puts it in the top layer, makes the page behind it inert and keeps Tab inside it, so aria-modal="true" is true. Where showModal is missing (jsdom, very old engines) it falls back to the `open` attribute.

- Element: `<lily-drawer>`

## Usage

From the Storybook story, `components/drawer.stories.ts`.

```html
<lily-drawer
  label="Navigation"
  side="left"
  open
  ><nav>Navigation content goes here.</nav></lily-drawer
>
```

## Attributes

- `open` — presence-based boolean; bindable. Shows the dialog as a modal.
- `label` — REQUIRED. Accessible name, via aria-label.
- `side` — "left" | "right" | "top" | "bottom", default "left". Which edge it enters from, exposed as data-side on the `<dialog>` for CSS.

## Keyboard

Escape (keydown or the native cancel event) closes it: removes the host `open` attribute and fires a bubbling, composed "lily-close" CustomEvent. Tab stays inside while it is open (showModal()). Opening moves focus inside; closing returns focus to the element that had focus when it opened.

## References

- `components/drawer/index.md` (canonical contract)
- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
