# HoverCard

Supplementary content displayed when triggered by hover or focus on a separate trigger element, rendered only when `open` is present. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Since this catalog has no runtime conditional-rendering mechanism, "only when open" is realised as `role`/`aria-label` present only while open, plus the `hidden` attribute reflecting !open — the closest equivalent to the other frameworks' full DOM removal.

- Element: `<lily-hover-card>`

## Usage

From the Storybook story, `components/hover-card.stories.ts`.

```html
<lily-hover-card
  open
  label="Profile preview for jdoe"
  ><strong>Jane Doe</strong>
  <p>Software Engineer at Acme Corp</p></lily-hover-card
>
```

## Attributes

- `open` — presence-based boolean; bindable (`el.toggleAttribute("open")`); default false (closed). The consumer manages hover/focus events on the trigger element to toggle this attribute.
- `label` — REQUIRED. Accessible name for the hover card, via aria-label — set only while open.

## References

- `components/hover-card/index.md` (canonical contract)
- WAI-ARIA tooltip role: https://www.w3.org/TR/wai-aria-1.2/#tooltip
- WAI-ARIA Tooltip Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
