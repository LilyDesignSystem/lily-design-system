# CodeBlock

A block of formatted code with optional line numbers and line highlighting. Uses `<pre>` to preserve whitespace and line breaks, containing a nested `<code>` element for semantic code marking. The consumer's content is moved into the inner `<code>`.

- Element: `<lily-code-block>`

## Usage

From the Storybook story, `components/code-block.stories.ts`.

```html
<lily-code-block
  label="Example function"
  line-numbers
  highlight-lines="2"
  >function greet(name) { return `Hello, ${name}!`; }</lily-code-block
>
```

## Attributes

- `label` — optional. Accessible label describing the code content; when present, also sets role="region" on the `<pre>`.
- `line-numbers` — presence-based boolean; reflected as data-line-numbers.
- `highlight-lines` — comma-separated line numbers to highlight; reflected as data-highlight-lines.

## References

- `components/code-block/index.md` (canonical contract)
- MDN `<pre>` element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/pre
