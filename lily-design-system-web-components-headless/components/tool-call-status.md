# ToolCallStatus

A headless inner part of ToolCall: the status of a tool call as a word, such as pending, running, done or error. Contract: `status` (optional) sets `data-status`; the visible status word is the children (consumer text, never colour alone). Renders a `<span class="tool-call-status">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-tool-call-status>`

## Usage

From the Storybook story, `components/tool-call-status.stories.ts`.

```html
<lily-tool-call-status label="ToolCallStatus">Text</lily-tool-call-status>
```

## Attributes

`status`. Other attributes (id, data-_, aria-_) are passed through to the `<span>`.

## References

- `components/tool-call-status/index.md` (canonical contract)
