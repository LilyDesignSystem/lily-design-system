# SlideOutDrawer

A drawer that slides out from the side of the page. It is modal (tasks.md P18-T6): the host `<lily-slide-out-drawer>` wraps a native `<dialog class="slide-out-drawer">` (the lily-dialog pattern), opened with showModal() while the host has `open`. The browser then puts it in the top layer, makes the page behind it inert and keeps Tab inside it, so aria-modal="true" is true. Where showModal is missing (jsdom, very old engines) it falls back to the `open` attribute.

- Element: `<lily-slide-out-drawer>`

## Usage

From the Storybook story, `components/slide-out-drawer.stories.ts`.

```html
<lily-slide-out-drawer
  label="Navigation menu"
  open
  ><nav>
    <ul>
      <li><a href="/">Home</a></li>
    </ul>
  </nav></lily-slide-out-drawer
>
```

## Attributes

- `open` — presence-based boolean; bindable. Shows the dialog as a modal.
- `label` — REQUIRED. Accessible name, via aria-label.

## Keyboard

Escape (keydown or the native cancel event) closes it: removes the host `open` attribute and fires a bubbling, composed "lily-close" CustomEvent. Tab stays inside while it is open (showModal()). Opening moves focus inside; closing returns focus to the element that had focus when it opened.

## References

- `components/slide-out-drawer/index.md` (canonical contract)
- WAI-ARIA Dialog (Modal) Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
