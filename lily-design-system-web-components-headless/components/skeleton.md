# Skeleton

A loading placeholder `<div>` — hidden entirely from screen readers (aria-hidden) but marked busy for the region it stands in for (aria-busy). The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

No attributes beyond the class hook — children (placeholder shapes) are optional and kept in place.

- Element: `<lily-skeleton>`

## Usage

From the Storybook story, `components/skeleton.stories.ts`.

```html
<lily-skeleton
  ><div class="skeleton-line"></div>
  <div class="skeleton-line"></div
></lily-skeleton>
```

## References

- `components/skeleton/index.md` (canonical contract)
- WAI-ARIA aria-busy: https://www.w3.org/WAI/ARIA/apd/states/aria-busy/
- MDN aria-hidden: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-hidden
