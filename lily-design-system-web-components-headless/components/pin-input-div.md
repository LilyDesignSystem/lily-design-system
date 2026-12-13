# PinInputDiv

A segmented PIN/OTP entry: a `<div role="group">` containing one single-character `<input>` per digit. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName); the digit inputs are built once at connect time — `length` is captured at connect and is not reactive, matching the canonical contract ("the pin length is expected to be static").

- Element: `<lily-pin-input-div>`

## Usage

From the Storybook story, `components/pin-input-div.stories.ts`.

```html
<lily-pin-input-div label="Enter PIN"></lily-pin-input-div>
```

## Attributes

- `label` — REQUIRED. Accessible label for the group, via aria-label.
- `length` — default 4. Number of digit inputs.
- `value` — initial combined string of digits; also exposed as a live `value` property.
- `disabled` — presence-based boolean, applied to every digit input.

## Properties

- `digitLabel` — (position, length) => string, optional. Each digit input's accessible name, e.g. (n, of) => `Digit ${n} of ${of}`. Without it each input is named by `label`: no English default. Property-only (a function cannot be an attribute); setting it after connect relabels the existing inputs.

## Keyboard

- Digit entry — accepts 0-9 only, auto-focuses the next input.
- `Backspace` — clears the current digit, or (when already empty) clears and focuses the previous digit.
- ArrowLeft / ArrowRight — move focus between digits.

## References

- `components/pin-input-div/index.md` (canonical contract)
- WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group
