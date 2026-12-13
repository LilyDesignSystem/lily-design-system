# MentionsInput

A text input with at-mention autocomplete suggestions. The component is a `<div>` wrapping an `<input role="combobox">` and a suggestions panel that the consumer fills (typically with a Listbox of matching mentions).

## Props

- `class` — string, optional. CSS class name.
- `label` — string, REQUIRED. aria-label for the input.
- `value` — string, default "". Input value.
- `triggerChar` — string, default "@". Character that opens the suggestions panel.
- `expanded` — boolean, default false. Whether the suggestions panel is open.
- `placeholder` — string, optional.
- `disabled` — boolean, default false.
- `onInput` — (event: Event & { currentTarget: HTMLInputElement }) => void, optional.
- `children` — JSX.Element, required. Suggestions panel content.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<MentionsInput
  label="Comment"
  value={text}
  expanded={open}
  onInput={handle}
>
  <Listbox label="People">…</Listbox>
</MentionsInput>
```

## Accessibility

- The inner input has role="combobox", aria-haspopup="listbox", aria-expanded, aria-autocomplete="list", aria-controls (the panel's id).

## Internationalization

- All user-facing strings (label, placeholder) are consumer-supplied.

## References

- Ant Design Mentions: https://ant.design/components/mentions
