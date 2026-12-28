# Splitter

A draggable divider for resizing adjacent panels. Use the arrow keys to resize. Enter collapses the panel to its minimum and a second press restores its position. Mark the separator `aria-disabled="true"` to prevent keyboard and pointer resizing.

## Canonical documentation

See [components/splitter/index.md](../../../components/splitter/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Nunjucks usage

```njk
{% from "components/splitter/macro.njk" import splitter %}

{{ splitter({ }) }}
```

## Attributes

`data-step` is how far one arrow press moves it. `data-unit-size`, the pixels in one unit of the value, writes
`--splitter-position` in pixels instead of a percentage. Pass either with the macro's `attributes`; one that is not a
positive number is an error (tasks.md P85-T9).

## Files

- `macro.njk` — Nunjucks macro implementation
- `macro.test.js` — vitest render test

---

Lily™ and Lily Design System™ are trademarks.
