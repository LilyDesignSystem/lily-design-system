# TagInputDiv

An input for adding and removing tags.

## Canonical documentation

See [components/tag-input-div/index.md](../../../components/tag-input-div/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Nunjucks usage

```njk
{% from "components/tag-input-div/macro.njk" import tagInputDiv %}

{{ tagInputDiv({ id: "tags", label: "Tags", tags: tags, removeLabel: removeLabel }) }}
```

## Files

- `macro.njk` — Nunjucks macro implementation
- `tag-input-div.js` — `initTagInputDiv(root)`: Enter fires `tag-input-div-add` (cancelable: a listener that calls `preventDefault()` rejects the tag and the field keeps the text, tasks.md P96-T16), and a remove button takes its tag out and fires `tag-input-div-remove`
- `macro.test.js` — vitest render test

## Parsing several tags

Set the root element's `parse` property before or after `initTagInputDiv(root)`: `root.parse = (text) => text.split(",")`.
Enter adds each tag, a paste that splits into two or more adds them, and each is its own `tag-input-div-add` event, so
rejected tags stay in the field (tasks.md P85-T9).

---

Lily™ and Lily Design System™ are trademarks.
