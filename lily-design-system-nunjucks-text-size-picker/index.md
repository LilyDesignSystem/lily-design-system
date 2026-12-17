# TextSizePicker (Nunjucks helper)

A reusable, headless Nunjucks 3 + vanilla-JS text-size control that
applies the chosen size to the document root via `data-text-size`,
with optional `localStorage` persistence.

The single source of truth is [spec/index.md](./spec/index.md). This file is the
user guide.

> **BREAKING (Unreleased).** This helper no longer renders a native
> `<select>`. It renders an icon button that opens a listbox, matching
> `theme-picker` and `locale-picker`. Consumers must now load
> `text-size-picker.client.js` — without it the button is inert. See
> [CHANGELOG.md](./CHANGELOG.md) for the migration, and
> [docs/ssr.md](./docs/ssr.md) for the no-JS consequences.

## Why this exists

Most text-size controls couple selection, persistence, and the actual
typographic scale into one opinionated widget. This one splits the
contract cleanly:

- **This helper** owns the `data-text-size` lifecycle, accessibility,
  and persistence — via a Nunjucks macro for the markup and a small
  ES module for the runtime.
- **Your CSS** owns the actual typography, keyed on
  `[data-text-size="{slug}"]`.
- **Consumers** own the visual style of the control via the
  `text-size-picker` class hooks.

The helper is a direct port of the Svelte canonical
`@lilydesignsystem/svelte-text-size-picker`. The DOM contract and
behaviour match clause-for-clause; only the framework idioms differ.

## How the pieces fit

The helper is a **macro + client.js** pair:

- The macro (`text-size-picker.njk`) renders the markup server-side or
  at static-site build time.
- The client (`text-size-picker.client.js`) is an ES module the
  consumer loads once per page. It picks up the markup via
  `data-lily-text-size-picker-*` hooks and owns **both** the
  browser-side lifecycle (storage, `data-text-size` apply, change
  events) **and** the whole listbox interaction (open/close, focus,
  keyboard, typeahead).

```
Nunjucks render time                 │  Browser runtime
                                      │
{{ textSizePicker({…}) }}            │  import { autoInit } from
   │                                  │    "./text-size-picker.client.js";
   ▼                                  │  autoInit();
<div class="text-size-picker"         │     │
  data-lily-text-size-picker-root     │     ▼
  data-lily-text-size-picker-*>       │  finds [data-lily-text-size-picker-root]
  <input type="hidden">               │     │
  <button aria-haspopup="listbox">    │     ▼
    <span aria-hidden="true">A</span> │  resolves initial slug
  </button>                           │     │
  <ul role="listbox" hidden>          │     ▼
    <li role="option">Medium</li>     │  applySize(slug):
    …                                 │    - target.dataset.textSize = slug
  </ul>                               │    - localStorage.setItem(...)
</div>                                │    - hidden input + aria-selected
                                      │    - opts.onChange(slug)
                                      │  …and wires the listbox keyboard
```

## Install

Copy the core files into your project or wire as a workspace
dependency:

| File                         | Purpose                |
| ---------------------------- | ---------------------- |
| `text-size-picker.njk`       | The Nunjucks macro.    |
| `text-size-picker.client.js` | The ES-module runtime. |

Runtime dependencies: `nunjucks` ≥ 3 server-side and standard DOM
APIs client-side.

## Quick start

1. Render the macro in your Nunjucks template:

```njk
{% from "./lily-design-system-nunjucks-text-size-picker/text-size-picker.njk" import textSizePicker %}

{{ textSizePicker({
    label: "Text size",
    sizes: ["small", "medium", "large", "x-large"],
    storageKey: "lily-text-size"
}) }}

{# The control is icon-only, so it never shows the active size.
   Pair it with a status region — see docs/accessibility.md. #}
<p class="text-size-picker-status" aria-live="polite"></p>
```

2. Load the client.js once per page. **This is not optional** — the
   button does not open without it:

```html
<script type="module">
  import { autoInit } from "/path/to/text-size-picker.client.js";
  const status = document.querySelector(".text-size-picker-status");
  autoInit({
    onChange(slug) {
      status.textContent = `Text size: ${slug}`;
    },
  });
</script>
```

3. Style each size in your CSS. **This is the half that actually
   satisfies WCAG 1.4.4** — the helper only signals the choice:

```css
[data-text-size="small"] {
  font-size: 0.875rem;
}
[data-text-size="medium"] {
  font-size: 1rem;
}
[data-text-size="large"] {
  font-size: 1.25rem;
}
[data-text-size="x-large"] {
  font-size: 1.5rem;
}
```

Use relative units throughout. Absolute `px` defeats both this control
and the user's own browser settings.

When the user picks `large`, the client:

- sets `data-text-size="large"` on `<html>`,
- writes `"large"` to `localStorage["lily-text-size"]`,
- mirrors `"large"` into the hidden input and the options'
  `aria-selected`,
- fires `onChange("large")` if provided.

A worked end-to-end example, including the type scale, is in
[`examples/01-basic.njk`](./examples/01-basic.njk).

## Markup

```html
<div
  class="text-size-picker"
  data-lily-text-size-picker-root
  …
>
  <input
    type="hidden"
    name="text-size"
    value="medium"
  />
  <button
    type="button"
    class="text-size-picker-button"
    aria-label="Text size"
    aria-haspopup="listbox"
    aria-expanded="false"
    aria-controls="text-size-picker-text-size-list"
  >
    <svg
      class="text-size-picker-icon"
      viewBox="0 0 16 16"
      aria-hidden="true"
      width="1.05rem"
      height="1.05rem"
    >
      …
    </svg>
  </button>
  <ul
    class="text-size-picker-list"
    id="text-size-picker-text-size-list"
    role="listbox"
    aria-label="Text size"
    tabindex="-1"
    hidden
  >
    <li
      class="text-size-picker-option"
      role="option"
      aria-selected="true"
      data-value="medium"
    >
      Medium
    </li>
    …
  </ul>
</div>
```

The package ships **no CSS at all**, including none for positioning the
open listbox. Style it with `.text-size-picker-list:not([hidden])` —
never `display: block`, which would override the `hidden` attribute
that is the open-state contract.

### Why the icon is a stroke-drawn "A"

A bundled outline SVG (`viewBox="0 0 16 16"`), not a Unicode character
(reversed 2026-09-16). It renders identically everywhere, unlike a
font-dependent glyph, and reads as the conventional text-size
affordance.

Override it with a `{% call %}` block:

```njk
{% call textSizePicker({label: "Text size", sizes: ["small", "large"]}) %}
    <span aria-hidden="true">Aa</span>
{% endcall %}
```

The block replaces the **icon**, not the label, and does not render
options. Keep whatever you put there `aria-hidden="true"` — the
accessible name must stay on `aria-label`.

## Initial size

The initial slug on `initTextSizePicker(root)` resolves to the first
non-empty value of:

1. `data-lily-text-size-picker-value` (i.e. `opts.value`).
2. `localStorage.getItem(storageKey)` (when set and readable).
3. `data-lily-text-size-picker-default-value` (i.e. `opts.defaultValue`).
4. `"medium"` if present among the option values.
5. `"normal"` if present.
6. The first option value that is not user-chosen, or `""` if none.

The user-chosen steps (`tiny`, `tinier`, `tiniest`, tasks.md P96-T40) are
below `1rem`: a person may choose one, and a stored or bound choice is
kept, but they are never the default. A `defaultValue` among them fails the macro render (Nunjucks has no `throw`, so the macro calls a name that is never defined, `textSizePickerRangeError_defaultValueIsUserChosen_anAuthorNeverSetsTextBelow1rem`), and `initTextSizePicker` throws a `RangeError` for hand-written markup carrying one. The client exports `TEXT_SIZE_STEPS` (the ten-step scale, `largest` to `tiniest`), `USER_CHOSEN_SIZES` and `initialSize(sizes, defaultValue)`; they are exported.

## Macro parameters

Full table in [spec/index.md §4.1](./spec/index.md#41-macro-parameters).
Required: `label`, `sizes`. Optional: `value`, `defaultValue`,
`storageKey`, `name` (default `"text-size"`), `sizeLabels`, `id`
(default `"text-size-picker-{name}"`), `classes`, `attributes`.

`label` is the accessible name for **both** the button and the
listbox. The button is icon-only, so this is the only accessible name
it has — it is load-bearing.

Default option labels title-case the slug per hyphen-word
(`x-large` → `X Large`). Pass `sizeLabels` to override any label;
typeahead matches the rendered label, so overrides participate.

There is deliberately **no** detection prop: unlike
`prefers-color-scheme` and `navigator.languages`, the web platform
exposes no OS "preferred text size" signal.

## Client.js API

```js
import { initTextSizePicker, autoInit, sizeName } from "./text-size-picker.client.js";
```

- `autoInit(opts?)` — find every
  `[data-lily-text-size-picker-root]` and wire it.
- `initTextSizePicker(root, opts?)` — wire a single root; returns
  `{setSize, destroy}`.
- `sizeName(slug)` — `"x-large"` → `"X Large"`. The JS statement of
  the label rule the macro applies in template syntax.

Optional `opts`:

- `onChange(size)` — fired once per applied change; receives the slug.
- `target` — element receiving `data-text-size` (defaults to
  `<html>`).

## Keyboard

Owned entirely by the client.js; none of it works before that module
runs. On the button: `ArrowDown` / `Enter` / `Space` open (`ArrowUp`
opens on the last option). On the list: arrows move and clamp,
`Home` / `End` jump, `PageUp` / `PageDown` move by ten (clamped),
`Enter` / `Space` select, `Escape` closes unchanged, `Tab` closes and
moves on — focus goes to the button first, so the default Tab proceeds
from the picker's position — and printable characters run APG
typeahead (a repeated character cycles through its matches). Full
table in [docs/accessibility.md](./docs/accessibility.md).

## Accessibility

- WCAG 2.2 AAA target; WAI-ARIA APG listbox pattern.
- Directly supports WCAG 1.4.4 (Resize Text) — provided your CSS
  actually delivers the resize.
- `aria-label` is the only accessible name the button has.
- **Without JavaScript the button cannot be operated at all**, which
  the old native `<select>` could. This matters more for a text-size
  control than for its siblings; browser zoom remains the backstop.

The honest tradeoffs — the `aria-label` dependency and weaker AT
support than a native `<select>` — are documented in
[docs/accessibility.md](./docs/accessibility.md), and the SSR and
no-JS consequences in [docs/ssr.md](./docs/ssr.md).

## Testing

`pnpm test` under a vitest + jsdom setup exercises every numbered
acceptance criterion in [spec/index.md §7](./spec/index.md#7-testing-acceptance-criteria).

## License

MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B. Contact
joel@joelparkerhenderson.com for other terms.

## Tooltip

`.text-size-picker-tooltip` (`<div role="tooltip" id="{id}-tooltip" hidden>`) is rendered right after the icon button, holding the button's `label`. `text-size-picker.client.js` shows it on pointer hover (button or tooltip) or keyboard focus (`:focus-visible`), hides it on `Escape` (focus stays) and never shows it while the popup is open. Not linked with `aria-describedby`. See `spec/index.md` (Tooltip).

---

Lily™ and Lily Design System™ are trademarks.
