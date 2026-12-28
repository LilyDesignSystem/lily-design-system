# Field

A form field wrapper with label, input, and error message.

## Canonical documentation

See [components/field/index.md](../../../components/field/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Nunjucks usage

```njk
{% from "components/field/macro.njk" import field %}

{{ field({ }) }}
```

## Files

- `macro.njk` — Nunjucks macro implementation
- `macro.test.js` — vitest render test

---

Lily™ and Lily Design System™ are trademarks.

## Linking the field's words (tasks.md P96-T46)

`field/field.js` (`linkFieldMarkup`, from `shared/field-control.ts`) links a field's words to its control: the control its `<label for>` names gets the ids of each `.hint` (or `.field-description`) and `.error-message` (or `.field-error`) that has an id and is not `hidden`, first in its `aria-describedby`, and `aria-invalid="true"` while an error is shown, when the field also has `data-invalid` for your CSS. `document.querySelectorAll(".field").forEach(linkFieldMarkup)`.
