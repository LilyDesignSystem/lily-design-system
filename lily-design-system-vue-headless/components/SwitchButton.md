# SwitchButton

A switch input is a UI/UX component that provides a binary toggle control, similar to a physical on/off switch. It uses `role="switch"` with `aria-checked` to communicate the current state to assistive technologies. The component supports both click and keyboard (Space key) activation for accessibility compliance.

Switch inputs are commonly used for settings, preferences, and feature toggles where users need to enable or disable a single option without submitting a form. Unlike checkboxes, switches provide immediate effect and convey an on/off semantic rather than checked/unchecked.

## Implementation Notes

- Renders a `<button type="button">` element with `role="switch"` for switch semantics
- Two-way binding of `checked` with `v-model:checked`
- Click handler toggles `checked` when not disabled
- Custom `onkeydown` handler processes the Space key to toggle state, with `preventDefault()` to avoid scrolling
- The `type="button"` prevents accidental form submission
- Supports rest props via `...restProps` for extensibility (e.g., `id`, `class`)

## Props

- `label`: string (required) -- accessible name applied via `aria-label`
- `checked`: boolean (default: false) -- whether the switch is on, bindable with `v-model:checked`
- `disabled`: boolean (default: false) -- whether the switch is disabled
- `...restProps`: spread onto the `<button>` element

## Usage

```vue
<SwitchButton label="Enable notifications" v-model:checked="checked" />
```

```vue
<SwitchButton label="Dark mode" v-model:checked="darkMode" :disabled="locked" />
```

## Keyboard Interactions

- Space: toggles the switch between on and off states (custom handler with `preventDefault`)
- Enter: activates the button (native button behavior)

## ARIA

- `role="switch"` -- identifies the element as a two-state toggle switch
- `aria-checked={checked}` -- communicates whether the switch is currently on (`true`) or off (`false`)
- `aria-label={label}` -- provides the accessible name for the switch control

## References

- WAI-ARIA Switch Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/switch/
- WAI-ARIA Switch Role: https://www.w3.org/TR/wai-aria-1.2/#switch

## Form value (tasks.md P96-T45)

`name`, `value` (default `"on"`) and `form`: a hidden input inside the button sends `name=value` while the switch is on, nothing while it is off or disabled, and a form reset puts `v-model:checked` back to its first value.
