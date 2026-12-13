# Badge

A `<span role="status">` for a small piece of status/count/label content.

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
