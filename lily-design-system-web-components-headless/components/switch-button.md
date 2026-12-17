# SwitchButton

A toggle switch for turning a setting on or off. Same WAI-ARIA Switch pattern as ToggleButton, but the canonical prop is named `checked` rather than `pressed` — the two components are kept distinct across every framework port, so this one is too.

- Element: `<lily-switch-button>`

## Usage

From the Storybook story, `components/switch-button.stories.ts`.

```html
<lily-switch-button label="Dark mode"></lily-switch-button>
```

## Attributes

- `label` — REQUIRED. Accessible name, rendered as aria-label.
- `checked` — presence-based boolean; toggled on click, reflected back onto the host attribute.
- `disabled` — presence-based boolean.

Fires a bubbling, composed "lily-change" CustomEvent<{ checked: boolean }> whenever the state changes by user interaction.

## Accessibility

role="switch" + aria-checked + aria-label (the entire accessible name).

## References

- `components/switch-button/index.md` (canonical contract)
- WAI-ARIA Switch Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/switch/

## Form value (tasks.md P96-T45)

`<lily-switch-button>` is a form-associated custom element (`ElementInternals`): with `name` the form sends `name=value` (`value` defaults to `"on"`) while the switch is on and enabled, a disabled `<fieldset>` disables it, the native `form` attribute names a form elsewhere, and a form reset puts `checked` back to what it was when the element first connected.
