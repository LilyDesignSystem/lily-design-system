# TextAreaInputWithCharacterCounter

A textarea with an immediate visible count and a delayed status announcement. The count uses UTF-16 code units to match the native `maxLength` limit. Some characters, including many emoji, use more than one unit.

## Usage

```tsx
<TextAreaInputWithCharacterCounter
  label="Feedback"
  maxLength={500}
  counterTemplate="{count} of {max}"
/>
```

## Props and behavior

- Name the textarea with `label`, an external label targeting `inputId`, or `labelledBy`.
- Omit `value` for internal editing. Resetting the form clears the field and restores the count. For controlled editing, update `value` with the text passed to `onChange`.
- Supply `maxLength` for the native limit. The default `counterTemplate` is `{count} / {max}`. Each occurrence of either placeholder is replaced.
- The status linked through `aria-describedby` updates after `announceDelay` milliseconds of quiet, by default 1000. Typing again cancels the pending announcement.
- `rows`, `placeholder`, `required` and `disabled` apply to the textarea. The textarea receives `aria-invalid`, `aria-errormessage` and any extra `aria-describedby` IDs alongside the counter. If no explicit label or input ID is set, `aria-label` or `aria-labelledby` names the textarea. Other HTML attributes go on the wrapper.
- Set `announceDelay` to zero to update the status immediately.
