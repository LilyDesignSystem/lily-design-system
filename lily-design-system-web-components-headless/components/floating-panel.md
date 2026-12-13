# FloatingPanel

A panel that overlays page content (tooltip, popover, dropdown menu, contextual UI), rendered only when `open` is present. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Since this catalog has no runtime conditional-rendering mechanism, "only when open" is realised as `role`/`aria-label` present only while open, plus the `hidden` attribute reflecting !open (removing the panel from the accessibility tree and hit-testing, the closest equivalent to the other frameworks' full DOM removal).

- Element: `<lily-floating-panel>`

## Usage

From the Storybook story, `components/floating-panel.stories.ts`.

```html
<lily-floating-panel
  open
  label="Live chat"
  ><h3>Support chat</h3>
  <p>How can we help?</p></lily-floating-panel
>
```

## Attributes

- `open` — presence-based boolean; bindable (`el.toggleAttribute("open")`); default false (closed).
- `label` — REQUIRED. Accessible name for the panel region, via aria-label — set only while open.

## References

- `components/floating-panel/index.md` (canonical contract)
- WAI-ARIA Practices - Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
