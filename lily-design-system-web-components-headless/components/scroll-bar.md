# ScrollBar

A focusable `<div role="scrollbar">` track element for a custom scrollbar control. No native element behaviour is worth deferring to for a plain `<div>`, so the custom element instance itself stands in for the wrapper (see lib/dom-utils.applySelfClassName). The component owns the ARIA scrollbar semantics, the keyboard and the live value; the consumer provides the draggable thumb as light-DOM children, scrolls its content on "lily-change", sets `value` back as the content scrolls, and handles drag.

- Element: `<lily-scroll-bar>`

## Usage

From the Storybook story, `components/scroll-bar.stories.ts`.

```html
<lily-scroll-bar
  label="Chat scroll"
  orientation="vertical"
  ><div class="scroll-thumb"></div
></lily-scroll-bar>
```

## Attributes

- `label` — REQUIRED. Accessible name via aria-label.
- `orientation` — "vertical" | "horizontal", default "vertical".
- `value` — initial value, default 0. Also a live `value` property.
- `min` — default 0.
- `max` — default 100.
- `step` — default 1. Arrow-key increment.
- `page-step` — default 10. Page Up / Page Down increment.
- `controls` — the id of the scrolled element, via aria-controls.

Fires a bubbling, composed "lily-change" CustomEvent<{ value: number }> whenever a key changes the value.

## Keyboard

- ArrowUp/ArrowLeft — decrease value by step
- ArrowDown/ArrowRight — increase value by step
- PageUp/PageDown — decrease/increase value by page-step
- `Home` — set value to min
- `End` — set value to max

## References

- `components/scroll-bar/index.md` (canonical contract)
- WAI-ARIA scrollbar role: https://www.w3.org/TR/wai-aria-1.2/#scrollbar
