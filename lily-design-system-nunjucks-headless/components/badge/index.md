# Badge

A static badge uses plain text. A nonblank label gives a static count `role="img"` and an accessible name, such as “3 unread messages”. Set `live` to announce changes through `role="status"`. A blank label leaves the visible text available.

## Canonical documentation

See [components/badge/index.md](../../../components/badge/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Nunjucks usage

```njk
{% from "components/badge/macro.njk" import badge %}

{{ badge({ text: "3", label: "3 unread messages" }) }}
```

## Files

- `macro.njk` — Nunjucks macro implementation
- `macro.test.js` — vitest render test

---

Lily™ and Lily Design System™ are trademarks.
