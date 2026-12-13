# ToolCall

A headless disclosure for one tool invocation, built on the native `<details>`. Closed by default. The `summary` content (typically ToolCallName and ToolCallStatus) goes inside `<summary class="tool-call-summary">`; the body (ToolCallInput, ToolCallOutput, ToolCallError) goes inside `<div class="tool-call-content">`. `status` (pending | running | done | error) sets data-status on the root, and aria-busy="true" only while running. The component never animates, times or opens itself: the consumer owns `open` (open it on error so ToolCallError is not hidden) and any spinner/animation CSS.

- Element: `<lily-tool-call>`

## Usage

From the Storybook story, `components/tool-call.stories.ts`.

```html
<lily-tool-call label="ToolCall"><span slot="summary">search_web</span>Body</lily-tool-call>
```

## Attributes

open — boolean attribute; reflects the `<details>` open state both ways (a native toggle updates the attribute and fires a `lily-change` CustomEvent). status — pending | running | done | error. Sets data-status; aria-busy only for running. Other attributes (id, data-_, aria-_) are passed through to the `<details>`. Children with slot="summary" go in `<summary class="tool-call-summary">`; all other children go in `<div class="tool-call-content">`.

## References

- `components/tool-call/index.md` (canonical contract)
