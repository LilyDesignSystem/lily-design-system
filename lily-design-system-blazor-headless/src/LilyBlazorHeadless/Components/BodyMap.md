# BodyMap

A picker for marking regions of the body on a consumer-supplied drawing, with a checkbox for each region.

A Blazor component that renders `<fieldset>`.

See `components/body-map/index.md` for the canonical documentation, and [spec/healthcare-ui](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/healthcare-ui/index.md) for the rules.

## Props

- `Label`: string (required) — the question, rendered as the `<legend>`
- `Regions`: { id, label }[] (required) — the regions, in the order the list shows them
- `Selected`: string[] (optional) — the chosen region ids (bindable or controlled)
- `Name`: string (optional) — the checkboxes' form name
- `Form` (optional) names the form that submits and resets each checkbox. Omit it to use the surrounding form.
- `Drawing` (optional) receives the chosen IDs so the caller can mark its shapes. Interactive rendering also restores the initial selection and notifies `SelectedChanged` on reset.

---

Lily™ and Lily Design System™ are trademarks.
