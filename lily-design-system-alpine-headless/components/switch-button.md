# SwitchButton

A toggle switch for turning a setting on or off.

- HTML tag: `<button>`
- CSS class: `switch-button`

## Markup

The markup to copy, as the package ships it.

```html
<button
  class="switch-button"
  x-data="lilySwitchButton(false)"
  x-bind="button"
  aria-label=""
>
  <!-- Consumer provides button content -->
</button>
```

## Keyboard

Tab to focus, Enter or Space to toggle

## Accessibility

role="switch", aria-checked reflects the state

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)

## Form value

To send the switch with a form (tasks.md P96-T45), put `<input type="hidden" name="reminders" value="yes" x-bind="field" />` inside the button: it is disabled, so not sent, while the switch is off, and a form reset puts the switch back to its first state.
