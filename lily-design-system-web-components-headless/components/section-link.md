# SectionLink

One section link in the navigation.

- Element: `<lily-section-link>`

## Usage

From the Storybook story, `components/section-link.stories.ts`.

```html
<lily-section-link href="/section-1">Section 1</lily-section-link>
```

## Attributes

- `href` — link target (default "#top").
- `current` — presence-based boolean; sets aria-current="page" when this link represents the current page.
- `...rest` — spread onto the `<a>`.

## References

- `components/section-link/index.md` (canonical contract)
- MDN aria-current: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current
