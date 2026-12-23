# Badge

A static badge uses plain text. A nonblank label gives a static count `role="img"` and an accessible name, such as “3 unread messages”. Set `live` to announce changes through `role="status"`. A blank label leaves the visible text available.

- Element: `<lily-badge>`

## Usage

From the Storybook story, `components/badge.stories.ts`.

```html
<lily-badge type="success">Active</lily-badge>
```

## Attributes

- `type` — "default" | "info" | "success" | "warning" | "error", default "default". Exposed as data-type.
- `label` — optional accessible label override, via aria-label.

## References

- `components/badge/index.md` (canonical contract)
