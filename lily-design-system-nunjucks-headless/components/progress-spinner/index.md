# ProgressSpinner

An indeterminate spinning progress indicator.

## Canonical documentation

See [components/progress-spinner/index.md](../../../components/progress-spinner/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Nunjucks usage

```njk
{% from "components/progress-spinner/macro.njk" import progressSpinner %}

{{ progressSpinner({ label: "Loading your appointments", text: "Loading your appointments" }) }}
```

## Files

- `macro.njk` — Nunjucks macro implementation
- `macro.test.js` — vitest render test

---

Lily™ and Lily Design System™ are trademarks.
