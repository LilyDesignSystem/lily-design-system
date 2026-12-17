# Button

A generic clickable button element, built on the native `<button>` for inherent keyboard and accessibility support.

Attributes (read once, at connect):

- `type` — "button" | "submit" | "reset", default "button".
- `disabled` — presence-based boolean.
- `disabled-focusable` — presence-based boolean. With `disabled`, the button stays focusable: `aria-disabled="true"` instead of the native `disabled`, and a click, Enter, Space or a form's implicit submission does nothing.
- `pressed` — "true" | "false"; aria-pressed is rendered ONLY when this attribute is present at all (toggle-button pattern), matching every other framework's `pressed: boolean | undefined` prop.
- `label` — accessible name override, rendered as aria-label.
- `...rest` — any other attribute is spread onto the inner `<button>`.

- Element: `<lily-button>`

## Usage

From the Storybook story, `components/button.stories.ts`.

```html
<lily-button label="Save">Save</lily-button>
```

## Usage notes

- `<lily-button label="Close dialog">` `<span aria-hidden="true">`×`</span>`
- `</lily-button>`

## Keyboard

Tab to focus, Enter or Space to activate — all native `<button>` behaviour; this component adds no keydown handling of its own.

## Accessibility

- Implicit button role from `<button>`.
- aria-pressed only when the pressed attribute is present.
- aria-label from the label attribute.

## References

- `components/button/index.md` (canonical contract)
- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
