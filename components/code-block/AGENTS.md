# CodeBlock

## Metadata

- Component: code-block
- PascalCase: CodeBlock
- Description: a block of formatted code with optional line numbers and line highlighting
- Purpose: Shows several lines of code with optional line numbers and highlighted lines.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <pre>
- CSS class: .code-block
- Interactive: no

## Key Behaviors

- Uses `<pre>` element to preserve whitespace and line breaks
- The consumer nests a `<code>` element for semantic code marking
- Line numbers and highlighted lines are the consumer's markup and CSS (for example one `<span>` per line, numbered with a CSS counter); the component adds none

## ARIA

- `aria-label` -- the `label`, with `role="region"`
- `role="region"` when `label` is given, because a name on a bare `<pre>` is not reliably read

## Keyboard

- None -- code blocks are informational, not interactive

## Props

- `label`: string (optional) -- accessible label describing the code content
- `children`: slot (required) -- the code content
- `...restProps`: Any additional HTML attributes

## Acceptance Criteria

- [ ] Renders <pre> element with class="code-block"
- [ ] Has role="region" and aria-label when `label` is given
- [ ] Supports line numbers and line highlighting
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS -- fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .code-block in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/code-block.html
- MDN `<pre>` element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/pre
