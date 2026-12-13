# ToolCallInput

A headless inner part of ToolCall: the input or arguments passed to a tool in a tool call. Contract: `label` (optional) sets `role="group"` and `aria-label`; without it neither is rendered. Renders a `<div class="tool-call-input">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-tool-call-input>`

## Usage

From the Storybook story, `components/tool-call-input.stories.ts`.

```html
<lily-tool-call-input label="ToolCallInput">Text</lily-tool-call-input>
```

## Attributes

`label`. Other attributes (id, data-_, aria-_) are passed through to the `<div>`.

## References

- `components/tool-call-input/index.md` (canonical contract)
