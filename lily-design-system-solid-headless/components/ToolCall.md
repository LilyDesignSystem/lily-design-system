# ToolCall

A headless disclosure for one tool invocation, built on the native `<details>`. Closed by default. The `summary` content (typically ToolCallName and ToolCallStatus) goes inside `<summary class="tool-call-summary">`; the body (ToolCallInput, ToolCallOutput, ToolCallError) goes inside `<div class="tool-call-content">`. `status` (pending | running | done | error) sets data-status on the root, and aria-busy="true" only while running. The component never animates, times or opens itself: the consumer owns `open` (open it on error so ToolCallError is not hidden) and any spinner/animation CSS.

## Props

- class, status, open (boolean, default false), onChange, summary (JSX.Element), children (JSX.Element, the body), ...restProps spread onto the root `<details>`.

## Keyboard

- Enter / Space on the native `<summary>` toggles.
