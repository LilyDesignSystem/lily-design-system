# SwitchButton

a toggle switch for turning a setting on or off

This is the Angular headless implementation. See `components/switch-button/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-switch-button></lily-switch-button>
```

## Files

- `SwitchButton.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `SwitchButton.spec.ts` — vitest + TestBed render test

## Form value (tasks.md P96-T45)

Inputs `name`, `value` (default `"on"`) and `form`: a hidden input inside the button sends `name=value` while the switch is on, nothing while it is off or disabled, and a form reset puts `[(checked)]` back to its first value.
