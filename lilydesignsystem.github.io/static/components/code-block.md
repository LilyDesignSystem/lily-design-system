# CodeBlock

A code block displays a block of formatted code with optional line numbers and line highlighting. Code blocks are used for presenting multi-line code examples, configuration files, or terminal output in documentation and tutorials.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

This headless component uses a `<pre>` element to preserve whitespace and formatting, providing a container for structured code display.

## Implementation Notes

- Uses `<pre>` element to preserve whitespace and line breaks
- The consumer nests a `<code>` element for semantic code marking
- Line numbers and highlighted lines are the consumer's markup and CSS (for example one `<span>` per line, numbered with a CSS counter); the component adds none
- `label` gives the block `role="region"` and an `aria-label`

## Props

- `label`: string (optional) -- accessible label describing the code content
- `children`: slot (required) -- the code content
- `...restProps`: Any additional HTML attributes

## Usage

Inline code within a paragraph, paired with a code block for a full example:

```html
<p>Add the <code>.button</code> class to your element.</p>

<CodeBlock label="Button markup example">
  <code>&lt;button class="button" type="submit"&gt; Save and continue &lt;/button&gt;</code>
</CodeBlock>
```

Highlighting a line is the consumer's markup, here a `<mark>`:

```svelte
<CodeBlock label="JavaScript greeting function">
  <code>{"function greet(name) {\n"}<mark>{"  return `Hello, ${name}!`;"}</mark>{"\n}"}</code>
</CodeBlock>
```

## Keyboard Interactions

- None -- code blocks are informational, not interactive
- Tab: Moves focus past the code block (not into it)

## ARIA

- `aria-label` -- the `label`, with `role="region"`
- `role="region"` when `label` is given, because a name on a bare `<pre>` is not reliably read; omit `label` for short snippets, since each one adds a landmark

## When to Use

- Use for multi-line formatted code with optional line numbers and syntax highlighting.
- Use in documentation, tutorials, or developer-facing content for code examples.
- Use when preserving whitespace and formatting is important.
- Use for configuration files, API responses, or structured data display.

## When Not to Use

- Do not use for single inline code references -- use Code instead.
- Do not use for terminal commands presented in a shell context -- use MockupShell for a terminal-style presentation.
- Do not use for non-code preformatted text that has no semantic code meaning.

## Headless

This component provides a `<pre>` element with optional line numbers, line highlighting data attributes, and accessible labeling, with zero visual styling. The consumer is responsible for all CSS including font family, background color, padding, border, overflow handling, line number display, and highlight styling.

## Styles

The consumer provides all CSS styling. The component renders with a `.code-block` class for targeting. No default styles are included -- this is a fully headless component.

## Testing

- Verify the component renders a `<pre>` element with class `code-block`
- Verify `role="region"` and `aria-label` are applied when `label` is given
- Verify pass-through attributes are applied

## Advice

- **Designers**: Use a monospace font with sufficient line height. Provide horizontal scrolling for long lines. Use a distinct background to separate code from surrounding content.
- **Developers**: Use the `label` prop to describe the code block purpose for screen readers. Nest a `<code>` element inside the `<pre>` for proper semantics.

## Related components

- `code` — an inline code span for displaying short code snippets within surrounding text
- `kbd` — show keyboard shortcuts and key combinations in a styled inline element

## Known limitations

None known.

## References

- MDN `<pre>` element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/pre

---

Lily™ and Lily Design System™ are trademarks.
