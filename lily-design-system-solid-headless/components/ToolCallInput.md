# ToolCallInput

The input or arguments passed to a tool in a ToolCall. Renders a `<div>` with the `tool-call-input` hook; with a `label` it becomes a named group, without one it has no role.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name; when given, role="group" and aria-label are rendered, otherwise neither.
- `children` — JSX.Element, optional. The content.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<ToolCallInput label="…">…</ToolCallInput>
```

```tsx
<ToolCall
  status="done"
  open
>
  <ToolCallInput label="…">
    <pre>…</pre>
  </ToolCallInput>
</ToolCall>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- role="group" and aria-label appear only when `label` is given
- The content is usually a `<pre>` or a description list of arguments

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<div>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div
