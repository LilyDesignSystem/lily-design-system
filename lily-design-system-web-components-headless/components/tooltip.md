# Tooltip

A small popup showing descriptive text on hover or focus. Wraps a real `<div role="tooltip">`.

DEVIATION FLAG: the canonical Svelte implementation fully unmounts the tooltip from the DOM when `visible` is false (a framework-native `{#if}`). There is no equivalent primitive for an autonomous custom element without destroying the host itself (which would discard the consumer's element entirely, not just its content) — this catalog's own established idiom for exactly this shape is Dialog's `open` attribute toggling the real element's `hidden`/`open` state instead of removing it (see dialog.ts). This port follows that idiom: `visible` (bindable, like Dialog's `open`) toggles the inner element's `hidden` property, which is equivalent from both a visual and an assistive-technology standpoint.

- Element: `<lily-tooltip>`

## Usage

From the Storybook story, `components/tooltip.stories.ts`.

```html
<lily-tooltip
  label="Additional info"
  visible
></lily-tooltip>
```

## Attributes

- `label` — REQUIRED. The tooltip text content.
- `visible` — presence-based boolean; bindable. Absent by default (the tooltip starts hidden).
- `id` — optional; for linking to a trigger element via aria-describedby.
- `trigger-id` — optional; the trigger's id. The tooltip then shows on its hover and keyboard focus, and Escape dismisses it.

## Properties

- `trigger` — HTMLElement or null. The trigger element itself, for one with no id, in a portal or a shadow root; it wins over `trigger-id`.

## Keyboard

With `trigger-id` or `trigger`, Escape hides a showing tooltip. Without them, the consumer hides it by toggling `visible`.

## References

- `components/tooltip/index.md` (canonical contract)
- WAI-ARIA Tooltip Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
