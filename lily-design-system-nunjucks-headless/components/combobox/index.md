# Combobox

A text input combined with a dropdown list for filtering options.

## Canonical documentation

See [components/combobox/index.md](../../../components/combobox/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Nunjucks usage

```njk
{% from "components/combobox/macro.njk" import combobox %}

{% call combobox({ id: "fruit", label: "Fruit", name: "fruit" }) %}
  <li role="option" data-value="apple">Apple</li>
  <li role="option" data-value="pear">Pear</li>
{% endcall %}
```

The macro is markup only. Load the behaviour once, as an ES module:

```js
import { autoInit } from "@lilydesignsystem/nunjucks-headless/components/combobox/combobox.js";
const handles = autoInit();
```

Repeated calls reuse existing bindings. When removing the controls, call `dispose()` on each handle. Give each control a unique `id`. The highlight clears when a result disappears or becomes disabled.

The keys, typing, blur and pointer are then the same as every other catalog. Choosing writes the value into the input and
dispatches a bubbling `combobox-select` event with `detail.value`; closing dispatches `combobox-close`. Filtering is yours.

## Field wiring

- `describedBy` — string. Ids for `aria-describedby` on the inner `<input>`, such as a field's description and error; `attributes` go to the wrapper and cannot reach the input (tasks.md P96-T17).
- `invalid` — boolean. `aria-invalid="true"` on the inner `<input>` while an error is shown.

## Files

- `macro.njk` — Nunjucks macro implementation
- `macro.test.js` — vitest render test
- `combobox.js` — the behaviour, copied from `shared/combobox-client.js`; edit it there
- `combobox.pattern.test.js` — the shared `combobox` contract

---

Lily™ and Lily Design System™ are trademarks.

## Form value (tasks.md P96-T45)

`name` goes on a hidden input inside the combobox (it was on the text input, which sent the typed words), with `selected` as its first value and `form`. `combobox.js` writes the chosen option's `data-value` (else its text) into it, clears it when the person types, and puts back its first value on a form reset.
