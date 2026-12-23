# BodyMap

A picker for marking regions of the body on a consumer-supplied drawing, with a checkbox for each region.

An Angular standalone component, selector `lily-body-map`, that renders `<fieldset>`.

See `components/body-map/index.md` for the canonical documentation, and [spec/healthcare-ui](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/healthcare-ui/index.md) for the rules.

## Props

- `label`: string (required) — the question, rendered as the `<legend>`
- `regions`: { id, label }[] (required) — the regions, in the order the list shows them
- `selected`: string[] (optional) — the chosen region ids (bindable or controlled)
- `disabled` (optional) disables the checkboxes and drawing together
- `name`: string (optional) — the checkboxes' form name
- `form` (optional) names the form that submits and resets each checkbox. Omit it to use the surrounding form.
- `content projection`: slot (optional) — the drawing; mark each clickable shape with `data-region`

---

Lily™ and Lily Design System™ are trademarks.
