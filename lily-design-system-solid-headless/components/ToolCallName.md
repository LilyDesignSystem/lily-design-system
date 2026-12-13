# ToolCallName

The name of the tool in a ToolCall, shown in its summary. Renders a `<span>` with the `tool-call-name` hook.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, optional. The tool name.
- `...restProps` — additional HTML attributes spread onto the root `<span>`.

## Usage

```tsx
<ToolCallName>…</ToolCallName>
```

```tsx
<ToolCall status="running">
  <ToolCallName>search_web</ToolCallName>
</ToolCall>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- No role or ARIA: plain text inside the ToolCall summary

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<span>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/span
