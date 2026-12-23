# MentionsInput

Type `@` to open a list of suggestions. The text field keeps focus while the user moves through the available options.

While disabled, the control reports a collapsed panel even when `expanded` is set.

## Field accessibility

The control receives `aria-describedby`, `aria-invalid` and `aria-errormessage`. Without `label`, `labelledBy` or `inputId`, use `aria-label` or `aria-labelledby` to name it. A wrapper with an explicit role keeps its own ARIA attributes.

## Usage

```tsx
<MentionsInput label="Comment">
  <ul
    role="listbox"
    aria-label="Contributors"
  >
    <li
      role="option"
      aria-selected="false"
      data-value="ada"
    >
      Ada Lovelace
    </li>
    <li
      role="option"
      aria-selected="false"
      data-value="grace"
    >
      Grace Hopper
    </li>
  </ul>
</MentionsInput>
```

## Props

- Name the field with `label`, an external label targeting `inputId`, or `labelledBy`.
- Omit `value` to let the input manage its text. For controlled editing update `value` from `event.currentTarget.value` in `onInput`, including after a selection.
- `triggerChar` defaults to `@`. Use `onQuery` to filter the supplied options by the text between the trigger and the caret.
- `onSelect` receives the option's `data-value`, falling back to its text. The field inserts the trigger, that value and a space, keeping the text after the caret.
- `expanded` starts the list open or closed. `onExpandedChange` reports opening and closing.
- `placeholder` and `disabled` apply to the input. Additional HTML attributes go on the wrapping div.

## Keyboard and accessibility

Arrow Down and Arrow Up wrap between available options. Enter inserts the highlighted mention. Escape or leaving the field dismisses suggestions. The combobox uses `aria-controls` for the panel and `aria-activedescendant` for the highlight.
