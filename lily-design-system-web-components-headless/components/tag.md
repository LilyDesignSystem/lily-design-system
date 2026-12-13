# Tag

A keyword label for categorizing content. Wraps a real `<span role="status">`.

- Element: `<lily-tag>`

## Usage

From the Storybook story, `components/tag.stories.ts`.

```html
<lily-tag label="Status: Completed">Completed</lily-tag>
```

## Attributes

- `label` — REQUIRED. Accessible label for screen readers: screen-reader text (class screen-reader-span) by default, or aria-label when live.
- `live` — presence-based boolean. Renders a role="status" live region, for a tag whose text changes in place. Off by default.

## References

- `components/tag/index.md` (canonical contract)
- WAI-ARIA Status Role: https://www.w3.org/TR/wai-aria-1.2/#status
