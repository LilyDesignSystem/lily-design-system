# SwitchButton

## Metadata

- Component: switch-button
- PascalCase: SwitchButton
- Description: a toggle switch for turning a setting on or off
- Purpose: Turns a setting on or off at once. Use a checkbox when the change waits for a submit.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <button>
- CSS class: .switch-button
- Interactive: yes

## Key Behaviors

- Renders a `<button type="button">` element with `role="switch"` for switch semantics
- Supports two-way binding for the `checked` prop enabling two-way data binding with two-way `checked` binding
- Click handler toggles `checked` when not disabled
- Custom `onkeydown` handler processes the Space key to toggle state, with `preventDefault()` to avoid scrolling
- The `type="button"` prevents accidental form submission
- Form value (tasks.md P96-T45; every web catalog since 2026-12-17): with `name`, a hidden `<input name value>` inside the button carries `value` (default `"on"`, as a checkbox) while the switch is on; it is disabled, so not sent, while the switch is off or disabled, as an unchecked checkbox. A hidden input is not interactive content, so it may sit inside the button and the root stays one `<button>`. A form reset puts `checked` back to the state it was given first, one tick after `reset`, unless the reset was cancelled. Per catalog: Svelte, React, Vue, Solid and Angular render the hidden input; Blazor too (`Name`, `Value`, `Form`, and a new `Disabled`; the reset through `wwwroot/form-reset.js`, not under static rendering); Nunjucks renders it from `name`, `value` and `form` (no longer on the `<button>`, where a `type="button"` was never sent) and `switch-button.js` keeps it in step; in HTML write the hidden input inside the button and the snippet's script keeps it in step (both from `shared/switch-button-client.js`); in Alpine bind it with `x-bind="field"`. Web Components use `ElementInternals` instead (`formAssociated`: the host's `name`, `value` and `form`, `formResetCallback`, and a disabled `<fieldset>` through `formDisabledCallback`)
- Supports rest props via `...restProps` for extensibility (e.g., `id`, `class`)

## ARIA

- `role="switch"` -- identifies the element as a two-state toggle switch
- `aria-checked={checked}` -- communicates whether the switch is currently on (`true`) or off (`false`)
- `aria-label={label}` -- provides the accessible name for the switch control

## Keyboard

- Space: toggles the switch between on and off states (custom handler with `preventDefault`)
- Enter: activates the button (native button behavior)

## Props

- `label`: string (required) -- accessible name applied via `aria-label`
- `checked`: boolean (default: false) -- whether the switch is on, bindable with two-way `checked` binding
- `disabled`: boolean (default: false) -- whether the switch is disabled
- `name`: string (optional) -- form field name; with it the form sends `name=value` while the switch is on (every web catalog, P96-T45)
- `value`: string (default: `"on"`) -- what the form sends while the switch is on
- `form`: string (optional) -- the id of the form the switch belongs to, when it sits outside it
- `...restProps`: spread onto the `<button>` element

## Acceptance Criteria

- [ ] Renders <button> element with class="switch-button"
- [ ] Has aria-label attribute
- [ ] Has role="switch"
- [ ] Keyboard navigation works correctly
- [ ] With `name`, a form sends `name=value` while on and nothing while off or disabled, and a form reset restores the first state
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .switch-button in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/switch-button.html
- WAI-ARIA Switch Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/switch/
- WAI-ARIA Switch Role: https://www.w3.org/TR/wai-aria-1.2/#switch
