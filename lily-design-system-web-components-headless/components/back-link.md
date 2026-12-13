# BackLink

A semantic `<a>` element representing backward navigation. Structurally identical to ActionLink; the distinction is purely semantic (the consumer chooses which to use based on what the link does).

- Element: `<lily-back-link>`

## Usage

From the Storybook story, `components/back-link.stories.ts`.

```html
<lily-back-link href="/previous">Back</lily-back-link>
```

## Attributes

- `href` — REQUIRED. The URL to navigate back to.
- `label` — optional accessible label override, via aria-label.

## References

- `components/back-link/index.md` (canonical contract)
