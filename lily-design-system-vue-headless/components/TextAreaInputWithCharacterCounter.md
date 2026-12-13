# TextAreaInputWithCharacterCounter

A headless component that wraps a native `<textarea>` and a character counter caption inside a `<div>`. The counter displays "[number] of [maximum] characters" below the text-area-input and updates reactively as the user types.

## Props

- `label` — string, required. Accessible name for the text-area-input via aria-label.
- `maxLength` — number, required. Maximum number of characters allowed.
- `counterTemplate` — string, default "{count} / {max}": the numbers alone, no English. Counter text template.
- `announceDelay` — number, default 1000. Milliseconds of quiet before the counter's status takes the new count.
- `rows` — number, optional. Number of visible text rows.
- `placeholder` — string, optional. Placeholder text for the text-area-input.
- `required` — boolean, default false. Whether the text-area-input is required.
- `disabled` — boolean, default false. Whether the text-area-input is disabled.

## Models

- `modelValue` — string, default "". Bindable text-area-input value.

## Usage

```vue
<TextAreaInputWithCharacterCounter label="Feedback" :maxLength="500" v-model="text" />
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
