# SwitchButton

A headless toggle switch that provides a binary on/off control using role="switch" with aria-checked. It renders as a `<button>` element and supports both click and keyboard (Space key) activation. Commonly used for settings, preferences, and feature toggles where users need to enable or disable a single option without submitting a form.

Give the switch a `name` to include it in a form. The form sends its value only while the switch is on and enabled. Reset restores the initial checked state. Cancelling the reset leaves the switch unchanged.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `checked` — boolean, default false. Whether the switch is on; controlled via checked + onChange.
- `disabled` — boolean, default false. Whether the switch is disabled.
- `...restProps` — additional HTML attributes spread onto the `<button>`.

## Usage

```tsx
<SwitchButton
  label="Enable notifications"
  checked={checked}
  onChange={setChecked}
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

## Keyboard

- Space: toggles the switch between on and off states (custom handler with preventDefault)
- Enter: activates the button (native button behavior)

## Accessibility

- role="switch" identifies the element as a two-state toggle switch
- aria-checked={checked} communicates whether the switch is on or off
- aria-label={label} provides the accessible name for the switch control

## Internationalization

- The label prop accepts any translated string
- No hardcoded user-facing strings

## References

- WAI-ARIA Switch Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/switch/
- WAI-ARIA Switch Role: https://www.w3.org/TR/wai-aria-1.2/#switch

## Form value (tasks.md P96-T45)

`name`, `value` (default `"on"`) and `form`: a hidden input inside the button sends `name=value` while the switch is on, nothing while it is off or disabled, and a form reset puts the switch back to its first state and calls `onChange`.
