# ToolCallStatus

The status of a tool call as a word (pending, running, done or error), shown in the ToolCall summary. Renders a `<span>` with the `tool-call-status` hook; `status` is exposed as data-status for the consumer's CSS.

## Props

- `class` — string, optional. CSS class name.
- `status` — string, optional. Rendered as data-status, for example pending, running, done or error.
- `children` — JSX.Element, optional. The visible status word.
- `...restProps` — additional HTML attributes spread onto the root `<span>`.

## Usage

```tsx
<ToolCallStatus status="running">…</ToolCallStatus>
```

```tsx
<ToolCallStatus status="running">Running</ToolCallStatus>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- The visible word carries the meaning; never show the status by colour alone (WCAG 1.4.1)
- No role or live region of its own

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<span>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/span
