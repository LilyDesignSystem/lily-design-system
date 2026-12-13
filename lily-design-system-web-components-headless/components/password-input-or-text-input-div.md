# PasswordInputOrTextInputDiv

A wrapper `<div>` around a native password/text input with an optional show/hide toggle button. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName); the input and toggle button are built once at connect time.

- Element: `<lily-password-input-or-text-input-div>`

## Usage

From the Storybook story, `components/password-input-or-text-input-div.stories.ts`.

```html
<lily-password-input-or-text-input-div
  label="Password"
  toggle-label="Show password"
></lily-password-input-or-text-input-div>
```

## Attributes

- `label` — REQUIRED. Accessible name for the input, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `show-toggle` — "true" | "false", default true (absent = true). When "false", the toggle button is not rendered.
- `toggle-label` — required. Accessible name and visible text for the toggle button.
- `required`, `disabled` — presence-based booleans, applied to the input.

## Keyboard

Enter/Space on the toggle button toggles visibility (native `<button>` behaviour).

## References

- `components/password-input-or-text-input-div/index.md` (canonical contract)
- HTML password input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/password
- WAI-ARIA Button Pattern (toggle): https://www.w3.org/WAI/ARIA/apg/patterns/button/
