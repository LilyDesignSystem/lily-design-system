# Command

A command palette for searching and executing actions.

## Canonical documentation

See [components/command/index.md](../../../components/command/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Nunjucks usage

```njk
{% from "components/command/macro.njk" import command %}

{% call command({ id: "files", label: "Files" }) %}
  <div role="option">Open</div>
  <div role="option">Save</div>
{% endcall %}
```

The macro is markup only. Load the keys once, as an ES module:

```js
import { autoInit } from "@lilydesignsystem/nunjucks-headless/components/command/command.js";
const handles = autoInit();
```

Repeated calls reuse existing bindings. When removing the controls, call each returned cleanup function. Give each control a unique `id`. The highlight clears when a result disappears or becomes disabled.

## Files

- `macro.njk` — Nunjucks macro implementation
- `macro.test.js` — vitest render test

---

Lily™ and Lily Design System™ are trademarks.
