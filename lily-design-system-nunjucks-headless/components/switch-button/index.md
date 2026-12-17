# SwitchButton

A toggle switch for turning a setting on or off.

## Canonical documentation

See [components/switch-button/index.md](../../../components/switch-button/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Nunjucks usage

```njk
{% from "components/switch-button/macro.njk" import switchButton %}

{{ switchButton({ }) }}
```

## Files

- `macro.njk` — Nunjucks macro implementation
- `macro.test.js` — vitest render test

---

Lily™ and Lily Design System™ are trademarks.

## Form value (tasks.md P96-T45)

`name`, `value` (default `"on"`) and `form` go on a hidden input inside the button, disabled while the switch is off or disabled (they were on the `<button>`, where a `type="button"` is never sent). `switch-button.js` (`autoInit()`, from `shared/switch-button-client.js`) flips `aria-checked` on click, keeps the hidden input in step and puts the switch back on a form reset.
