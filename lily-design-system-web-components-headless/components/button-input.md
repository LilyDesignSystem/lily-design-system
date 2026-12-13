# ButtonInput

A native `<input type="button">` for form actions. Distinguished from Button, which uses `<button>` with a children slot: this component's visible label is plain text carried by the `value` attribute, matching native `<input type="button">` semantics.

- Element: `<lily-button-input>`

## Usage

From the Storybook story, `components/button-input.stories.ts`.

```html
<lily-button-input value="Submit"></lily-button-input>
```

## Attributes

- `value` — REQUIRED. The button label text displayed on the input.
- `label` — optional accessible-name override via aria-label; when provided, screen readers announce this instead of the value text.
- `disabled` — presence-based boolean.
- `...rest` — spread onto the `<input>` (name, onclick, …).

## References

- `components/button-input/index.md` (canonical contract)
- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
