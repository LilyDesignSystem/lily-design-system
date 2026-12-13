# TextAreaInputWithCharacterCounter

A headless component that wraps a native `<textarea>` and a character counter caption inside a `<div>`. The counter displays "[number] of [maximum] characters" below the text-area-input and updates reactively as the user types.

## Props

- `className` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the text-area-input via aria-label.
- `value` — string, default "". Current text-area-input value.
- `maxLength` — number, required. Maximum number of characters allowed.
- `counterTemplate` — string, default "{count} / {max}": the numbers alone, no English. Counter text template.
- `announceDelay` — number, default 1000. Milliseconds of quiet before the counter's status takes the new count.
- `rows` — number, optional. Number of visible text rows.
- `placeholder` — string, optional. Placeholder text for the text-area-input.
- `onChange` — (value: string) => void, optional. Callback when value changes.
- `required` — boolean, default false. Whether the text-area-input is required.
- `disabled` — boolean, default false. Whether the text-area-input is disabled.
- `...restProps` — additional HTML attributes spread onto the wrapper `<div>`.

## Usage

```tsx
<TextAreaInputWithCharacterCounter
  label="Feedback"
  maxLength={500}
  value={value}
  onChange={setValue}
/>
```

## Keyboard

- Tab: Focus the text-area-input (native browser behavior)
- Standard text-area-input keyboard interactions

## Accessibility

- aria-label on the text-area-input provides accessible name
- aria-describedby links text-area-input to the counter
- the visible counter is aria-hidden; a visually hidden role="status" takes the same text announceDelay ms after typing pauses, so a run of keystrokes is announced once

## Internationalization

- counterTemplate prop allows full customization of counter text
- {count} and {max} placeholders are replaced with actual values

## References

- MDN text-area-input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/text-area-input
