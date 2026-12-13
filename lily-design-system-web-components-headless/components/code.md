# Code

An inline code span for displaying short code snippets within surrounding text. Uses the native `<code>` element for semantic inline code; purely presentational, no interactive behaviour.

No attributes beyond the shared class hook.

- Element: `<lily-code>`

## Usage

From the Storybook story, `components/code.stories.ts`.

```html
<lily-code>const answer = 42;</lily-code>
```

## References

- `components/code/index.md` (canonical contract)
- MDN `<code>` element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/code
