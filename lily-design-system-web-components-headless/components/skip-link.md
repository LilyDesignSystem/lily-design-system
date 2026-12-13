# SkipLink

A hidden link for keyboard users to skip to main content. Should be the first focusable element on the page. The label text is rendered as the link's text content (which natively serves as the accessible name) — there is no children slot.

- Element: `<lily-skip-link>`

## Usage

From the Storybook story, `components/skip-link.stories.ts`.

```html
<lily-skip-link
  href="#content"
  label="Skip to content"
></lily-skip-link>
```

## Attributes

- `href` — the anchor target the link navigates to (default "#content").
- `label` — the visible link text (required: the words are yours).
- `...rest` — spread onto the `<a>`.

## References

- `components/skip-link/index.md` (canonical contract)
- WCAG 2.1 Bypass Blocks: https://www.w3.org/WAI/WCAG21/Understanding/bypass-blocks.html
- WAI-ARIA Authoring Practices - Skip Navigation: https://www.w3.org/WAI/ARIA/apg/practices/skip-nav/
