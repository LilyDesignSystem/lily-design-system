# Sheet

A panel that slides in from a screen edge as an overlay. It is modal (tasks.md P18-T6): the host `<lily-sheet>` wraps a native `<dialog class="sheet">` (the lily-dialog pattern), opened with showModal() while the host has `open`. The browser then puts it in the top layer, makes the page behind it inert and keeps Tab inside it, so aria-modal="true" is true. Where showModal is missing (jsdom, very old engines) it falls back to the `open` attribute.

- Element: `<lily-sheet>`

## Usage

From the Storybook story, `components/sheet.stories.ts`.

```html
<lily-sheet
  label="Settings"
  side="right"
  open
  ><p>Sheet content.</p></lily-sheet
>
```

## Attributes

- `open` — presence-based boolean; bindable. Shows the dialog as a modal.
- `label` — REQUIRED. Accessible name, via aria-label.
- `side` — "left" | "right" | "top" | "bottom", default "right". Which edge it enters from, exposed as data-side on the `<dialog>` for CSS.

## Keyboard

Escape (keydown or the native cancel event) closes it: removes the host `open` attribute and fires a bubbling, composed "lily-close" CustomEvent. Tab stays inside while it is open (showModal()). Opening moves focus inside; closing returns focus to the element that had focus when it opened.

## References

- `components/sheet/index.md` (canonical contract)
- WAI-ARIA Dialog (Modal) Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
