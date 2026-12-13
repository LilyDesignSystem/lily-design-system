# SubmitInput

A native `<input type="submit">` that submits its containing form. Same shape as ResetInput: the accessible name comes from `value` (the button's own visible label text), not a separate `label` prop.

- Element: `<lily-submit-input>`

## Usage

From the Storybook story, `components/submit-input.stories.ts`.

```html
<lily-submit-input value="Submit"></lily-submit-input>
```

## Attributes

- `value` — visible button text and accessible name; with none the browser shows its own word; also a live `value` property.
- `disabled` — presence-based boolean.
- `...rest` — spread onto the `<input>`.

## Keyboard

Enter or Space activates (native `<input type="submit">` behaviour; also triggers the browser's built-in form validation).

## References

- `components/submit-input/index.md` (canonical contract)
- MDN input type="submit": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/submit
