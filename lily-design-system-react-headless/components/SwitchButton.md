# SwitchButton

A switch input is a UI/UX component that provides a binary toggle control, similar to a physical on/off switch. It uses `role="switch"` with `aria-checked` to communicate the current state to assistive technologies. The component supports both click and keyboard (Space key) activation for accessibility compliance.

Switch inputs are commonly used for settings, preferences, and feature toggles where users need to enable or disable a single option without submitting a form. Unlike checkboxes, switches provide immediate effect and convey an on/off semantic rather than checked/unchecked.

Give the switch a `name` to include it in a form. The form sends its value only while the switch is on and enabled. Reset restores the initial checked state. Cancelling the reset leaves the switch unchanged.

The switch always uses `type="button"` and `role="switch"`. Its `aria-checked` state follows `checked`. Forwarded attributes cannot turn a toggle into a form submission or override its announced state.

## Implementation Notes

- Renders a `<button type="button">` element with `role="switch"` for switch semantics
- Supports controlled component usage for the `checked` prop
- Click handler toggles `checked` when not disabled
- Pointer clicks, Space and Enter share the native button click. Call `event.preventDefault()` in `onClick` to cancel a toggle.
- With `aria-disabled="true"`, the switch stays focusable, keeps its state and contributes no form value.
- The `type="button"` prevents accidental form submission
- Supports rest props via `...restProps` for extensibility (e.g., `id`, `class`)

## Props

- `label`: string (required) -- accessible name applied via `aria-label`
- `checked`: boolean (default: false) -- whether the switch is on; controlled
- `disabled`: boolean (default: false) -- whether the switch is disabled
- `name`: string (optional) -- form field name: a hidden input inside the button sends `name=value` while the switch is on, nothing while it is off or disabled; a form reset restores the first state and calls `onChange` (tasks.md P96-T45)
- `value`: string (default: `"on"`) -- what the form sends while the switch is on
- `form`: string (optional) -- the id of the form the switch belongs to, when it sits outside it
- `...restProps`: spread onto the `<button>` element

## Usage

```tsx
<SwitchButton
  label="Enable notifications"
  checked={isChecked}
  onChange={setIsChecked}
/>
```

```tsx
<SwitchButton
  label="Dark mode"
  checked={darkMode}
  onChange={setDarkMode}
  disabled={locked}
/>
```

## Keyboard Interactions

- Press and release Space to toggle the switch.
- Enter: activates the button (native button behavior)

## ARIA

- `role="switch"` -- identifies the element as a two-state toggle switch
- `aria-checked={checked}` -- communicates whether the switch is currently on (`true`) or off (`false`)
- `aria-label={label}` -- provides the accessible name for the switch control

## References

- WAI-ARIA Switch Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/switch/
- WAI-ARIA Switch Role: https://www.w3.org/TR/wai-aria-1.2/#switch
