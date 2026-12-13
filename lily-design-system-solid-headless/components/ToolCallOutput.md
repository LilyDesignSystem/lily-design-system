# ToolCallOutput

The output or result returned by a tool in a ToolCall. Renders a `<div>` with the `tool-call-output` hook; with a `label` it becomes a named group, without one it has no role.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name; when given, role="group" and aria-label are rendered, otherwise neither.
- `children` — JSX.Element, optional. The content.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<ToolCallOutput label="…">…</ToolCallOutput>
```

```tsx
<ToolCall
  status="done"
  open
>
  <ToolCallOutput label="…">
    <pre>…</pre>
  </ToolCallOutput>
</ToolCall>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- role="group" and aria-label appear only when `label` is given
- Large output can be scrolled; make a scrollable region keyboard-focusable through restProps

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<div>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div
