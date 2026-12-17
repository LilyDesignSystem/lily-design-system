# InlineEditForm

A form wrapper for inline editing of content.

## Canonical documentation

See [components/inline-edit-form/index.md](../../../components/inline-edit-form/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Nunjucks usage

```njk
{% from "components/inline-edit-form/macro.njk" import inlineEditForm %}

{{ inlineEditForm({ }) }}
```

## Submit

The macro's form posts to `action`: a submit is a page request, so the server decides whether the page it returns shows
the form again (`editing: true`), and there is no `closeOnSubmit` (tasks.md P96-T16). To keep the form open for a fresh
draft, or a rejected value as typed, render it again with `editing: true` and the value.

## Files

- `macro.njk` — Nunjucks macro implementation
- `macro.test.js` — vitest render test

---

Lily™ and Lily Design System™ are trademarks.
