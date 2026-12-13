# ToolCallError

A headless inner part of ToolCall: the error shown when a tool call fails. Contract: `role="alert"` announces the error when it appears (open the tool call on error so it is not hidden inside a closed `<details>`). Renders a `<div class="tool-call-error">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-tool-call-error>`

## Usage

From the Storybook story, `components/tool-call-error.stories.ts`.

```html
<lily-tool-call-error label="ToolCallError">Text</lily-tool-call-error>
```

## Attributes

none. Other attributes (id, data-_, aria-_) are passed through to the `<div>`.

## References

- `components/tool-call-error/index.md` (canonical contract)
