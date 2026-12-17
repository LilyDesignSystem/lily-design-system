# CheckListItem

One check list item component with a checkbox.

## Canonical documentation

See [components/check-list-item/index.md](../../../components/check-list-item/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Nunjucks usage

```njk
{% from "components/check-list-item/macro.njk" import checkListItem %}

{{ checkListItem({ }) }}

{{ checkListItem({
  id: "rm-102",
  name: "roadmap",
  value: "rm-102",
  checked: true,
  label: "Cardiac care",
  description: "Owned by the heart team"
}) }}
```

`name` and `value` go on the checkbox, so a ticked item is sent with the form. `description` (or `descriptionHtml`) is
written after the label, outside it, in `.check-list-item-description`, and linked to the checkbox with
`aria-describedby`; its id is `{inputId}-description`, or `descriptionId` (tasks.md P96-T43). The checked state is the
native checkbox's: the server renders `checked`, and the page reads the form.

## Files

- `macro.njk` — Nunjucks macro implementation
- `macro.test.js` — vitest render test

---

Lily™ and Lily Design System™ are trademarks.
