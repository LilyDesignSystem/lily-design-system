# Footnote

A `<span role="note">` for supplementary content (citations, source references, clarifications), not an `<aside>`, so each footnote is not its own landmark. The `id` moves from the host to the span, the target of an in-page reference (`<a href="#fn1">`); it is not used as a name.

- Element: `<lily-footnote>`

## Usage

From the Storybook story, `components/footnote.stories.ts`.

```html
<lily-footnote id="fn1">Source: Example et al., 2024</lily-footnote>
```

## Attributes

- `id` — REQUIRED. The element id.
- `...rest` — spread onto the `<span>`.

## References

- `components/footnote/index.md` (canonical contract)
- WAI-ARIA note role: https://www.w3.org/TR/wai-aria-1.2/#note
