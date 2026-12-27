# SearchInput

An input for entering a search query <input type="search">.

## Canonical documentation

See [components/search-input/index.md](../../../components/search-input/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Nunjucks usage

```njk
{% from "components/search-input/macro.njk" import searchInput %}

{{ searchInput({ }) }}
```

## Keyboard

Escape clears text that is there, and keeps a dialog or popup around the field open; on an empty field it passes through. `components/widget-init.js` does this: call `autoInit()` once.

## Files

- `macro.njk` — Nunjucks macro implementation
- `macro.test.js` — vitest render test

---

Lily™ and Lily Design System™ are trademarks.
