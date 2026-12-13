# ResetInput

A native `<input type="reset">` that resets a form to its default values. Unlike TextInput, the accessible name comes from `value` (the button's own visible label text) rather than a separate `label`/aria-label prop — matching the canonical contract, which lists only `value` and `disabled` as props. A consumer who wants an aria-label override may still pass one through `...rest`.

- Element: `<lily-reset-input>`

## Usage

From the Storybook story, `components/reset-input.stories.ts`.

```html
<lily-reset-input value="Reset"></lily-reset-input>
```

## Attributes

- `value` — visible button text and accessible name; with none the browser shows its own word; also a live `value` property.
- `disabled` — presence-based boolean.
- `...rest` — spread onto the `<input>`.

## Keyboard

Enter or Space activates (native `<input type="reset">` behaviour; the browser resets every sibling form field for free).

## References

- `components/reset-input/index.md` (canonical contract)
- MDN input type="reset": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/reset
