# ToolCallOutput

A headless inner part of ToolCall: the output or result returned by a tool in a tool call. Contract: `label` (optional) sets `role="group"` and `aria-label`; without it neither is rendered. Renders a `<div class="tool-call-output">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-tool-call-output>`

## Usage

From the Storybook story, `components/tool-call-output.stories.ts`.

```html
<lily-tool-call-output label="ToolCallOutput">Text</lily-tool-call-output>
```

## Attributes

`label`. Other attributes (id, data-_, aria-_) are passed through to the `<div>`.

## References

- `components/tool-call-output/index.md` (canonical contract)
