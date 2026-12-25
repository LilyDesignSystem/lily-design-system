# ChatComposer

A headless chat input form: a `<textarea>` that grows with its content (rows from the number of lines, clamped between minRows and maxRows) and ONE button that is "send" normally and turns into "stop" while `busy`. Enter sends; Shift+Enter inserts a line break; Enter while an IME composition is in progress does nothing. The send button is disabled, never hidden, when the text is empty or the form is disabled. The component never clears the text (the consumer does, in its send handler), never animates, and carries no strings: the textarea name, the send word and the stop word are required props. Models, attachments and menus are consumer composition (put them in the default slot, rendered before the textarea).

Omit `value` to keep a local draft. A native reset clears that draft.
Pass `value` and `onChange` to let the parent manage the draft. A reset preserves the controlled value.

## Props

- class, label, sendLabel, stopLabel (all required strings except class), value, onChange, placeholder, name, minRows (1), maxRows (8), busy, disabled, onSend(value), onStop(), children (before the textarea), ...restProps spread onto the root `<form>`.

## Keyboard

- Enter sends; Shift+Enter inserts a line break; Enter during IME composition is ignored.
