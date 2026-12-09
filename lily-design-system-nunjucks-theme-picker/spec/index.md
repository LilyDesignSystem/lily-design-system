# ThemePicker — Specification (Nunjucks)

Single source of truth for the `@lilydesignsystem/nunjucks-theme-picker`
Nunjucks helper. This file drives implementation, testing, and
documentation in the spec-driven-development style: anything not in
this spec is out of scope; anything in this spec must be exercised by a
test.

Sibling files in this directory:

- `theme-picker.njk` — the macro implementation
- `theme-picker.client.js` — the runtime JS that owns the lifecycle
- `theme-picker.test.ts` — vitest spec exercising every clause in §4–§7
- `index.md` — user-facing readme

The companion headless catalog entry
(`lily-design-system-nunjucks-headless/components/theme-select/`) is a
pure macro container — a native `<select>` with `<option>` children.
This helper is the opinionated, reusable counterpart split into:

- **macro** — server-side template that renders the markup with
  `data-lily-*` hooks
- **client.js** — browser-side ES module that picks up the markup and
  owns the dynamic loading lifecycle

---

## 1. Goal

Give a Nunjucks-rendered application a drop-in, headless theme picker
that:

1. Renders an accessible icon button that opens a listbox of available
   themes, from a Nunjucks macro (server-side / SSG-time).
2. **Loads themes dynamically at runtime** from a developer-specified
   directory URL (e.g. `/assets/themes/`) via a companion client-side
   JS module.
3. Applies the chosen theme by injecting / swapping one
   `<link rel="stylesheet">` in `document.head` and by setting a
   `data-theme="…"` attribute on the document root.
4. Optionally persists the chosen theme to `localStorage` so the choice
   survives reload.
5. Ships zero CSS — the consumer styles every visual aspect via the
   `theme-picker` class hook.

## 2. Non-goals

- Bundling theme CSS files inside the macro. Themes are author-owned
  static assets the consumer drops into their `assets/` or `public/`
  directory.
- Auto-discovering themes via directory listing. Browsers cannot list
  a directory, so the consumer always supplies the list of available
  theme slugs.
- Providing colour, spacing, or typography values. Theme tokens live
  inside each theme CSS file.
- Eleventy-only or 11ty-only features. The macro only depends on
  Nunjucks 3 + DOM APIs and runs in any Nunjucks host (Eleventy,
  Express, raw `nunjucks.render`).
- A `ThemeProvider` style wrapper. Theme application happens at the
  document root, not in a wrapping element.
- Inline `<script>` tags inside the macro output. The client.js is a
  separate ES module the consumer loads once per page.

## 3. Architectural decisions

- **Icon button + listbox, not a native `<select>`.** The control is an
  icon-only `<button>` that opens a `<ul role="listbox">`. This buys a
  narrow, icon-sized control and full styling control over the open
  list, at the cost of the native control's free keyboard semantics and
  its no-JS operability (see §5.7 and §6).
- **Split between macro and client.js.** Nunjucks renders static HTML;
  both the listbox interaction (open/close, focus, keyboard, typeahead)
  and the lifecycle (storage, link swap, attribute set) can only happen
  in the browser. The macro emits the markup with
  `data-lily-theme-picker-*` hooks and the client.js looks them up.
- **Ids come from a macro parameter, not a counter.** A Nunjucks macro
  is a pure template with no module-level mutable state, so it cannot
  mint an incrementing per-instance id the way the canonical Svelte
  helper does. The macro derives its id prefix from `name` instead, and
  accepts an explicit `id` override. Ids are therefore deterministic
  and SSR-safe (no `Math.random`, no `Date.now`) — but two instances
  sharing a `name` collide unless the consumer passes distinct `id`s.
- **One `<link>` per select name.** Switching themes mutates `href`
  on a single `<link rel="stylesheet" data-lily-theme-picker="{name}">`.
  Only the active theme is fetched.
- **`data-theme` attribute is the activation switch.** Theme CSS
  files scope their `:root[data-theme="slug"]` rules so authors can
  preload multiple themes and switch with the attribute alone.
- **Single `opts` object on the macro** — matches the Lily Nunjucks
  convention (`{% from "…" import themePicker %}` then
  `{{ themePicker({label: "Theme", themesUrl: "/assets/themes/", themes: […]}) }}`).
- **Vanilla ES module client.js** — no framework dependency. The
  client exports `initThemePicker(root, opts?)` to wire one select
  and `autoInit()` to find every `data-lily-theme-picker-root` on
  the page.
- **SSR-safe** — the macro is a pure template. The client.js guards
  every DOM read/write behind a `typeof document !== "undefined"`
  check so it can be imported in non-browser environments without
  side effects.

## 4. Public API

### 4.1 Macro parameters

`{% from "./theme-picker.njk" import themePicker %}` then
`{{ themePicker(opts) }}`.

| Key                | Type                    | Required | Default                 | Purpose                                                                                                                                                           |
| ------------------ | ----------------------- | -------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`            | `string`                | yes      | —                       | Accessible name for BOTH the button and the listbox. The button is icon-only, so this is the only accessible name it has.                                         |
| `themesUrl`        | `string`                | yes      | —                       | Base URL of the themes directory. Trailing `/` is auto-normalised at runtime.                                                                                     |
| `themes`           | `array<string>`         | yes      | —                       | Available theme slugs (e.g. `["light", "dark", "abyss"]`).                                                                                                        |
| `value`            | `string`                | no       | `""`                    | Initial theme slug. Emitted as `data-lily-theme-picker-value` for the client to read (see §4.2).                                                                  |
| `defaultValue`     | `string`                | no       | —                       | Initial theme when nothing else is supplied at runtime.                                                                                                           |
| `storageKey`       | `string`                | no       | `""`                    | If non-empty, the client.js persists the selection to `localStorage`.                                                                                             |
| `detectFromSystem` | `boolean`               | no       | `false`                 | When true, the client.js resolves `prefers-color-scheme` to `"dark"` / `"light"` if neither `value` nor storage supplied a slug. Client-only — see §5.2 and §5.8. |
| `name`             | `string`                | no       | `"theme"`               | Hidden-input `name`, AND the discriminator on the managed `<link data-lily-theme-picker="{name}">`, AND the default id prefix.                                    |
| `extension`        | `string`                | no       | `".css"`                | File extension appended to each slug to build the URL.                                                                                                            |
| `themeLabels`      | `object<string,string>` | no       | `{}`                    | Optional pretty labels per slug.                                                                                                                                  |
| `id`               | `string`                | no       | `"theme-picker-{name}"` | Id prefix for the listbox (`{id}-list`) and its options (`{id}-option-{i}`). Pass an explicit value when two instances share a `name`.                            |
| `classes`          | `string`                | no       | `""`                    | Extra CSS classes on the root `<div>`.                                                                                                                            |
| `attributes`       | `object<string,string>` | no       | `{}`                    | Extra HTML attributes spread onto the root `<div>`.                                                                                                               |

The `placeholder` parameter was **removed** in the icon-button release.
There is no `<select>` left to pin a placeholder onto, and the closed
control now shows an icon rather than any word.

A `{% call %}` block body replaces the default icon inside the button
— the Nunjucks equivalent of the canonical helper's `children`:

```njk
{% call themePicker({label: "Theme", themesUrl: "/assets/themes/", themes: themes}) %}
  <svg class="my-icon" aria-hidden="true" viewBox="0 0 16 16">…</svg>
{% endcall %}
```

The block replaces only the icon. It does not render options, and it
must not supply the accessible name — that stays on `aria-label`.

The macro never emits the word `"default"` for option labels; an
option's visible text comes from `themeLabels[slug]` when supplied
and otherwise from the slug with its first character upper-cased
(e.g. `"light"` → `"Light"`).

### 4.2 DOM contract (macro output)

```html
<div
  class="theme-picker {classes}"
  data-lily-theme-picker-root
  data-lily-theme-picker-name="{name}"
  data-lily-theme-picker-themes-url="{themesUrl}"
  data-lily-theme-picker-extension="{extension}"
  data-lily-theme-picker-storage-key="{storageKey}"
  data-lily-theme-picker-default-value="{defaultValue}"
  data-lily-theme-picker-value="{value}"
  {…attributes}
>
  <input
    type="hidden"
    name="{name}"
    value="{selected}"
    data-lily-theme-picker-input
  />
  <button
    type="button"
    class="theme-picker-button"
    aria-label="{label}"
    aria-haspopup="listbox"
    aria-expanded="false"
    aria-controls="{id}-list"
    data-lily-theme-picker-button
  >
    <svg
      class="theme-picker-icon"
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      width="1.05rem"
      height="1.05rem"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
      />
      <path
        d="M8 2a6 6 0 0 1 0 12z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  </button>
  <div
    class="theme-picker-tooltip"
    role="tooltip"
    id="{id}-tooltip"
    hidden
  >
    {label}
  </div>
  <ul
    class="theme-picker-list"
    id="{id}-list"
    role="listbox"
    aria-label="{label}"
    tabindex="-1"
    hidden
    data-lily-theme-picker-list
  >
    <li
      class="theme-picker-option"
      id="{id}-option-{i}"
      role="option"
      aria-selected="true|false"
      data-value="{slug}"
    >
      {labelFor(slug)}
    </li>
  </ul>
</div>
```

**Tooltip.** `.theme-picker-tooltip` is a sibling right after the icon button, always in the markup, `hidden` at rest, holding the button's `label` text (no new macro argument, no new English). `client.js` shows it while the pointer is over the button or over the tooltip itself (hoverable) and while the button has keyboard focus (`:focus-visible`; a mouse click's focus does not count); `Escape` dismisses it without moving focus, wherever focus is while the tooltip is visible (a document-level `keydown` listener exists only while it is shown, so pointer-hover-only works too; WCAG 1.4.13), until the pointer re-enters or focus leaves and returns; it is never shown while the listbox is open. It is purely visual: the text duplicates the button's `aria-label`, so it is deliberately **not** linked with `aria-describedby` (that would announce the name twice). Position and appearance are consumer/theme CSS, via the `hidden` attribute. Canonical reference: the Svelte helper's Tooltip paragraph.

- The root is a `<div>` carrying the `theme-picker` class hook plus the
  consumer's `classes`; `attributes` spread onto it.
- The button icon is a bundled contrast/half-circle SVG (`viewBox="0
0 16 16"`), not a Unicode character (reversed 2026-09-16 — see §9),
  wrapped in `aria-hidden="true"`. The accessible name comes from
  `aria-label` alone — the icon is never the name.
- `data-lily-theme-picker-value` is emitted **only when `opts.value` is
  non-empty**; it remains the sole channel by which the consumer's
  `value` prop reaches the client. It is a data attribute rather than
  baked-in control state precisely so the browser paints nothing the
  client will have to correct.
- The macro resolves a server-side `selected` slug as
  `value or defaultValue or ("light" if present else themes[0])`. It
  marks exactly ONE option `aria-selected="true"` and every other
  option `aria-selected="false"`, and pre-fills the hidden input with
  it. `storageKey` and navigator preferences are client-only inputs, so
  the client may resolve a different slug after it runs; that is
  expected, and the listbox is closed while it happens.
- The listbox renders `hidden`, the button renders
  `aria-expanded="false"`, no option carries `data-active`, and the
  list carries no `aria-activedescendant`. Those are all client-owned,
  open-state concerns.
- Option ids are deterministic: `{id}-option-{index}`, where `id`
  defaults to `theme-picker-{name}`. No `Math.random`, no `Date.now`,
  so server and client markup always agree.
- The hidden `<input>` preserves form participation and the `name`
  prop. It is pre-filled server-side, so a form submitted without any
  JS still carries a theme.
- The macro output contains NO inline `<style>` and NO `<script>` —
  the consumer loads `theme-picker.client.js` separately.

### 4.3 Client.js exports

`theme-picker.client.js` is an ES module exporting:

| Export                            | Type                                            | Purpose                                                                                                                                                                                   |
| --------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `normaliseThemesUrl(url)`         | `(string) => string`                            | Ensure exactly one trailing `/`.                                                                                                                                                          |
| `themeHref(url, slug, extension)` | `(string, string, string) => string`            | Build the theme href.                                                                                                                                                                     |
| `themeName(theme)`                | `(string) => string`                            | Resolve a slug to its display label: each hyphen-separated word title-cased (`"high-contrast"` → `"High Contrast"`). Mirrors `localeName` in locale-picker.                               |
| `matchSystemTheme(themes)`        | `(string[]) => string`                          | Resolve `prefers-color-scheme` to `"dark"` / `"light"`, or `""` when that slug is absent from `themes` or `matchMedia` is unavailable. Mirrors `matchNavigatorLanguage` in locale-picker. |
| `initThemePicker(root, opts?)`    | `(HTMLElement, object?) => {setTheme, destroy}` | Wire one rendered root.                                                                                                                                                                   |
| `autoInit(opts?)`                 | `(object?) => Array<{setTheme, destroy}>`       | Find every `[data-lily-theme-picker-root]` and init it.                                                                                                                                   |

`initThemePicker` returns a controller with:

- `setTheme(slug)` — apply a theme imperatively (mirrors choosing an option).
- `destroy()` — remove every event listener the module attached,
  including the one on `document`. The applied DOM is left as-is.

`initThemePicker` returns an inert controller (both methods no-ops) when
`document` is undefined, when `root` is falsy, or when the expected
button / listbox children are missing.

Optional `opts` for both `initThemePicker` and `autoInit`:

- `onChange(slug)` — callback fired once per applied change.
- `target` — `HTMLElement` that receives `data-theme` (defaults to
  `document.documentElement`).

## 5. Behaviour

### 5.1 URL construction

For a theme slug `slug`, the loaded URL is exactly:

```
normaliseThemesUrl(themesUrl) + slug + extension
```

`normaliseThemesUrl` ensures exactly one trailing `/`.

### 5.2 Initial value resolution (client-side, on `initThemePicker`)

The initial theme is the first non-empty value of:

1. The root's `data-lily-theme-picker-value` attribute (i.e. the
   consumer's `value` prop). The macro omits the attribute entirely
   when `opts.value` is unset, so an absent attribute reads as `""`
   and falls through.
2. `localStorage.getItem(storageKey)` (only if `storageKey` is set
   and the read does not throw).
3. `matchSystemTheme(values)` — only when `detectFromSystem` is true.
   Returns `""` when the preferred scheme is not among the rendered
   options, or when `matchMedia` is unavailable.
4. The root's `data-lily-theme-picker-default-value` attribute.
5. `"light"` if present among the rendered option values.
6. The first option's `data-value`, or `""` if none.

**BREAKING (Unreleased): `value` now precedes storage.** Until this
change the order was storage-first, on the theory that a returning
user's saved choice should win. It should not. `opts.value` is the
channel a Nunjucks consumer uses to pass a theme they _already_
resolved on the server — from a cookie, a session, a signed-in user's
profile — and that is the whole point of rendering server-side. Under
storage-first, a stale `localStorage` entry silently overrode it, so a
user who changed their theme on another device, or whose account
preference was updated server-side, saw the old theme with no
indication why. Value-first also matches every other Lily helper,
including the canonical Svelte one.

Storage still wins over everything _below_ `value`, so the returning
user with no server-resolved theme lands on their saved choice exactly
as before. Consumers who genuinely want the old behaviour can get it
explicitly by reading `localStorage` themselves and passing the result
as `opts.value`.

This position mirrors `detectFromNavigator` in locale-picker: detection
slots in after storage and before `defaultValue` in both helpers.

### 5.3 Applying a theme

Applying a theme `slug` performs, in order:

1. Locate or create the managed `<link
rel="stylesheet" data-lily-theme-picker="{name}">` in
   `document.head`.
2. Set `link.href = normaliseThemesUrl(themesUrl) + slug + extension`.
3. Set `data-theme="{slug}"` on the resolved target element
   (defaults to `document.documentElement`).
4. If `storageKey` is non-empty, write the slug to `localStorage`
   inside a try/catch.
5. Mirror the slug into the hidden input's `value`, and re-derive every
   option's `aria-selected` so exactly one reads `"true"`.
6. Call `opts.onChange?.(slug)` if supplied.

Applying is **idempotent**: a theme already applied is a no-op, so none
of the steps above repeat and `onChange` does not re-fire. `setTheme` on
the returned controller _is_ this function, so without the guard a
consumer that mirrors the value back from `onChange` re-enters it
forever.

### 5.4 Reactivity

The client.js attaches listeners for `click` and `keydown` on the
button, `click` and `keydown` on the listbox, `focusout` on the root,
and `click` on `document` (for click-outside dismissal). Choosing an
option — by click or by Enter / Space — applies the slug and closes the
listbox. `setTheme` on the returned controller performs the same apply
without touching open state.

Note that `aria-selected` tracks the APPLIED theme, not the active
option. Moving the active option with the arrow keys changes
`data-active` and `aria-activedescendant` only; nothing is selected
until the user commits.

### 5.5 Open / close

Opening sets `list.hidden = false`, `aria-expanded="true"`, seeds the
active option, and moves focus to the `<ul>`. Opening an EMPTY list
seeds the active index at -1, so `aria-activedescendant` is absent
rather than pointing at an id that does not exist. Closing sets
`list.hidden = true`, `aria-expanded="false"`, clears `data-active` and
`aria-activedescendant`, and — except when the close was caused by a
click outside or focus leaving the root — returns focus to the button.
On `Tab` the focus move to the button happens FIRST, without cancelling
the key: hiding the focused list would drop focus to `<body>` and the
browser's default Tab would restart from the top of the document.

### 5.6 Keyboard contract (WAI-ARIA APG listbox)

On the **button**:

| Key                           | Action                                               |
| ----------------------------- | ---------------------------------------------------- |
| `ArrowDown`, `Enter`, `Space` | Open, active option = the selected one (or index 0). |
| `ArrowUp`                     | Open, active option = the LAST option.               |

On the **listbox**:

| Key                     | Action                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ArrowDown` / `ArrowUp` | Move the active option. Clamps at the ends; does NOT wrap.                                                                                                                                                                                                                                                                                                   |
| `Home` / `End`          | Jump to the first / last option.                                                                                                                                                                                                                                                                                                                             |
| `Enter` / `Space`       | Select the active option, apply it, close, return focus to the button.                                                                                                                                                                                                                                                                                       |
| `Escape`                | Close and return focus, leaving the value unchanged.                                                                                                                                                                                                                                                                                                         |
| `PageUp` / `PageDown`   | Move the active option by ten, clamped — an APG-optional key that earns its place in a 57-theme list.                                                                                                                                                                                                                                                        |
| `Tab`                   | Close and move on — focus goes to the button first, without cancelling the key, so the browser's default Tab proceeds from the picker's position rather than from `<body>`.                                                                                                                                                                                  |
| Printable character     | APG typeahead over the option labels: a single character advances to the NEXT option starting with it, and repeating that character keeps cycling through its matches; only a buffer of differing characters refines the match, anchored at the active option. The buffer resets 500 ms after the last keystroke. Chords with Ctrl / Meta / Alt are ignored. |

Pointer behaviour: clicking an option selects it, applies it, and closes the listbox — the same close
`Enter` performs; clicking the button
toggles; clicking outside the root closes; focus leaving the root
closes.

### 5.7 SSR and the no-JS story

The macro renders deterministic markup; no DOM access at template
time. The client.js touches `document` only after
`initThemePicker(root)` is called, and only when
`typeof document !== "undefined"`.

**The control is not operable before the client JS runs.** The button
is inert: it has no handler, so it will not open the listbox, and the
listbox stays `hidden`. This is a genuine regression from the native
`<select>` this helper used to render, which was fully usable with no
JS at all. The only no-JS affordance that survives is the pre-filled
hidden input, which lets a form submit still carry a theme. Consumers
for whom no-JS operability is a hard requirement should use the
headless catalog's plain `theme-picker` `<select>` container instead of
this helper. See [docs/ssr.md](../docs/ssr.md).

### 5.8 Where detection lives, and why the server markup ignores it

`detectFromSystem` is resolved **only** in the client.js. `matchMedia`
does not exist at Nunjucks render time, so the macro cannot know the
user's colour-scheme preference and does not try: it emits the flag as
`data-lily-theme-picker-detect-from-system` and nothing more.

The macro's own server-side `selected` resolution (§4.2) therefore stays
the narrower `value or defaultValue or ("light" if present else
themes[0])`. It is deliberately _not_ the §5.2 chain — storage and
`matchMedia` are both client-only inputs — and the two are consistent
rather than contradictory: the server marks the best slug it can know
about, the listbox renders closed, and `initThemePicker` runs
`applyTheme` on init, rewriting `aria-selected` and the hidden input if
the client resolves something different. No user ever sees the
intermediate state as an interactive control, because the button is
inert until the client runs (§5.7).

The consequence worth stating plainly: with `detectFromSystem` and no
`value`, the server-rendered `aria-selected` will often name a
different theme than the one that ends up applied. That is expected. A
consumer who needs the two to agree on first paint must resolve the
theme server-side — a cookie set from a client-side `matchMedia` probe
— and pass it as `opts.value`. This is the same tradeoff
`detectFromNavigator` carries in locale-picker.

## 6. Accessibility

- The button carries `aria-haspopup="listbox"`, `aria-expanded`, and
  `aria-controls`; the `<ul>` carries `role="listbox"`; each `<li>`
  carries `role="option"` and an explicit `aria-selected`.
- The active option is conveyed with `aria-activedescendant` on the
  focused `<ul>`, per the APG listbox pattern — focus itself stays on
  the `<ul>`.
- `aria-label` is the ONLY accessible name the button has, because the
  icon is `aria-hidden`. A missing or vague `label` leaves the control
  effectively unnamed.
- A custom listbox has weaker and less consistent assistive-technology
  support than a native `<select>`. (The old glyph-font-rendering
  tradeoff no longer applies: the icon is a bundled SVG, not a Unicode
  character — reversed 2026-09-16.) Stated in
  [docs/accessibility.md](../docs/accessibility.md).
- WCAG 2.2 AAA is the target. Focus styling is the consumer's CSS
  concern, and the closed button shows no text, so the consumer is
  responsible for surfacing the active theme elsewhere if users need
  it.
- The control never emits the word `"default"`.

## 7. Testing acceptance criteria

`theme-picker.test.ts` must assert every numbered item below. Tests
run under vitest + jsdom. Items 1–6 exercise the macro via
`nunjucks.renderString`; items 7–13 exercise the client.js against a
jsdom document populated from the macro output.

1. Macro renders a `<div class="theme-picker">` root containing a
   `<button type="button">` with `aria-haspopup="listbox"`,
   `aria-expanded="false"`, and `aria-controls` pointing at a
   `<ul role="listbox" tabindex="-1">`.
   The button renders the default SVG icon inside an `aria-hidden`
   `<svg>`, so the icon is never the accessible name.
2. `aria-label` equals the supplied `label` on BOTH the button and the
   listbox.
3. Macro renders one `<li role="option">` per entry in `themes`; the
   hidden input carries the supplied `name`.
4. Each option carries its slug on `data-value` and a unique,
   deterministic id; re-rendering the same macro call yields the same
   ids. An explicit `id` namespaces `{id}-list` and `{id}-option-{i}`.
5. Default labels title-case the slug (`"light"` → `"Light"`); the
   word `"default"` never appears.
6. `themeLabels` override the default title-case label.
7. After `initThemePicker(root)`, a `<link rel="stylesheet"
data-lily-theme-picker="{name}">` exists in `document.head` and
   its `href` equals `${normalise(themesUrl)}${initial}${extension}`,
   where `initial` resolves to `"light"` when present (else first
   theme).
8. Initial apply also sets
   `document.documentElement.dataset.theme` to the resolved slug.
9. Choosing an option updates the link `href`, the `data-theme`
   attribute, the hidden input's value, and fires `onChange` with the
   new slug.
10. When `storageKey` is set, the active slug is written to
    `localStorage` and read back as the initial value on a fresh
    init.
11. When `themesUrl` lacks a trailing slash, the constructed href
    still has exactly one slash between directory and slug.
12. `normaliseThemesUrl` and `themeHref` are exported pure helpers
    that match §5.1.
13. Extra `attributes` keys in `opts` (e.g. `{"data-testid":"tp"}`)
    are spread onto the root `<div>`; `destroy()` detaches every
    listener.
14. In the server markup, before any JS runs, the listbox is `hidden`,
    the button is `aria-expanded="false"`, no option carries
    `data-active`, and the list carries no `aria-activedescendant`.
15. In the server markup exactly ONE option has
    `aria-selected="true"` and every other option has an explicit
    `aria-selected="false"`. With `opts.value` set it is that value;
    with no value it is `"light"` when present, else `themes[0]`.
    (This replaces the retired placeholder-pinning guard — there is no
    placeholder and no `<select>` to pin.)
16. The hidden input is pre-filled server-side with the resolved slug,
    so a no-JS form submit still carries a theme.
17. When `opts.value` is set, the root carries
    `data-lily-theme-picker-value="{value}"`, and
    `initThemePicker(root)` resolves the initial theme from it (in
    preference to `defaultValue`).
18. When `opts.value` is unset, the root carries no
    `data-lily-theme-picker-value` attribute at all.
19. A `{% call %}` block body replaces the default icon inside the
    button; `aria-label` still carries the accessible name.
20. On the button, `ArrowDown` / `Enter` / `Space` open the listbox,
    set `aria-expanded="true"`, and move focus to the `<ul>`;
    `ArrowUp` opens with the LAST option active.
21. Opening seeds the active descendant on the selected theme.
    `ArrowDown` / `ArrowUp` move it and clamp at both ends rather than
    wrapping; `Home` / `End` jump to the first / last option.
22. `Enter` and `Space` on the listbox select the active option, apply
    it, close the listbox, and return focus to the button.
23. `Escape` closes and returns focus without changing the theme and
    without firing `onChange`. `Tab` closes and puts focus on the
    button, so the browser's default Tab proceeds from the picker's
    position.
24. Printable characters run a typeahead over the option labels; the
    buffer accumulates across keystrokes and resets 500 ms after the
    last one; chords with Ctrl / Meta / Alt are ignored. Clicking an
    option selects it, clicking the button toggles, clicking outside
    closes, and focus leaving the root closes. `aria-selected` follows
    the applied theme rather than the merely-active option.
25. `themeName` is an exported pure helper that title-cases each
    hyphen-separated word of a slug, and the macro's rendered option
    labels agree with it for every slug.
26. `matchSystemTheme` resolves `"dark"` and `"light"` from
    `prefers-color-scheme`, returns `""` when that slug is absent from
    the supplied list, and returns `""` when `matchMedia` is
    unavailable (SSR — and jsdom, which does not implement it).
27. `detectFromSystem` resolves the initial theme when nothing above it
    in §5.2 did; detection is off unless opted in; storage beats
    detection; detection beats `defaultValue`. The macro emits
    `data-lily-theme-picker-detect-from-system` (defaulting to
    `"false"`), and detection never changes the server-rendered
    `aria-selected`.
28. `opts.value` beats a conflicting `localStorage` entry; storage
    still applies when `opts.value` is absent; and the full order runs
    value > storage > detection > `defaultValue` > `"light"` > first.

Accessibility hardening (ported from the canonical Svelte spec's
§7.21–§7.24):

29. `Tab` from the open list puts focus on the button BEFORE closing,
    without cancelling the key, so the browser's default Tab proceeds
    from the picker's position rather than from `<body>`.
30. A repeated typeahead character cycles through its matches (the
    search starts at the option after the active one, wrapping once);
    a buffer of differing characters refines the match anchored at the
    active option.
31. `PageUp` / `PageDown` move the cursor by ten, clamped.
32. An empty list opens without `aria-activedescendant`.
33. An `onChange` that mirrors the value back through `setTheme`
    does not re-enter apply: it fires once per changed value.
34. Renders `.theme-picker-tooltip` (`role="tooltip"`) as a sibling right after the icon button, holding the button's label, `hidden` at rest, and the button carries no `aria-describedby`.
35. Pointer over the button shows it; leaving hides it.
36. It stays visible while the pointer is over the tooltip itself.
37. Keyboard focus on the button (`:focus-visible`) shows it; blur hides it; mouse-induced focus does not.
38. `Escape` on the button dismisses it without moving focus; re-entering shows it again.
39. It is never shown while the listbox is open.
40. Initialising the same root twice replaces the first tooltip wiring rather than doubling it.
41. Pointer hover shows the tooltip with focus elsewhere; Escape pressed on `document.body` or another element dismisses it (without `preventDefault`, without moving focus), and the document `keydown` listener exists only while the tooltip is visible (removed on hide, `destroy()` and re-init).

## 8. Out-of-scope (future)

- An inline-style loader for CSP contexts that block external
  stylesheets.
- A `preload` option that emits `<link rel="preload" as="style">`
  for every available theme.

## 9. Tracking

- Package directory: `lily-design-system-nunjucks-theme-picker/` (top-level subproject; until 2026-10-10 inside `lily-design-system-nunjucks-helpers/`)
- Spec version: 0.1.0
- Created: 2026-06-05
- License: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B
  (or contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;
- **2026-09-16**: default icon changed from the Unicode glyph U+25D1
  CIRCLE WITH RIGHT HALF BLACK (exported as `CIRCLE_WITH_RIGHT_HALF_BLACK`)
  to a bundled outline SVG. Maintainer-directed, applied to all five
  page-header pickers the same day. The glyph constant was removed,
  not renamed — there is no longer a single swappable character value.

## Open state and disabled (2026-10-16)

Macro params `open?: boolean` and `disabled?: boolean`; client option `onOpenChange(open)`, a bubbling `openchange` event (`detail`: the new state) and the controller methods `isOpen()`, `setOpen(next)` and `setDisabled(next)`. Idiom: the macro renders the state (a popup rendered open has `aria-expanded="true"` and no `hidden`; `disabled` wins and renders a closed popup), the client reads it as the initial state and never reports it, and the callbacks and methods carry changes after that. `setOpen` is state only (focus does not move); the keys and the pointer still move it. Tests: "open state and disabled".

## Native select variant (2026-10-30, RFC 3 prototype; ported from Svelte)

macro param `variant` (`"listbox"` or `"select"`, default `"listbox"`). With `"select"` the root is `<div class="theme-picker {class}" data-variant="select">` holding one
`<select class="theme-picker-select" name="{name}" aria-label="{label}" disabled?>` and one
`<option class="theme-picker-option" value="{slug}" selected?>{label for slug}</option>` per theme; no button,
listbox, tooltip or hidden input. Initial value resolution (§5.2) and applying (§5.3) are unchanged. The macro renders the resolved option `selected`, so the field works with no script; `theme-picker.client.js` resolves the initial value (§5.2, now one shared `resolveInitialTheme`) and applies each change (`onChange` once). `isOpen()` is always false and `setOpen()` does nothing; `setTheme` and `setDisabled` work. Keyboard,
typeahead and the mobile picker are the platform's: the component adds no key handlers. Styling with
`appearance: base-select` belongs in theme CSS behind `@supports (appearance: base-select)` (see the Svelte package's
`docs/styling.md`). Tests: `theme-picker.test.ts`, 'variant="select"'.

## Follow this device, kept in a cookie (2026-11-16)

Ported from the Svelte reference ([spec §5.6 and §5.7](../../lily-design-system-svelte-theme-picker/spec/index.md#56-follow-this-device-2026-11-16)). Macro options: `systemLabel`, `systemThemes` and `cookieName`; the macro renders the `"system"` option and marks it selected when nothing else is given, and a server passes the cookie back as `value`. `onChange(theme, choice)`.

- With the system label set, the options are `"system"` (`SYSTEM_THEME`) first, then the themes; that option also carries
  `theme-picker-option-system`, the hook the themes draw the line under. The select variant puts
  `<hr class="theme-picker-separator">` after it.
- While `"system"` is chosen the picker applies the light or dark theme from `prefers-color-scheme`, and follows the device
  when it switches. With the label set and nothing kept, the picker starts there.
- The change callback also receives the choice (`"system"` or the slug), so a controlled consumer keeps following the device.
- With a cookie name, the choice (not the theme it applied) is kept in a first-party cookie: `Path=/`, `SameSite=Lax`,
  `Secure` on https, 400 days. It is read before `localStorage`; a value that is not one of the choices is ignored.
- The pure helpers are `theme-choice.ts`, copied from `shared/theme-choice.ts` by `bin/sync-shared-modules`: never edit
  this copy. Tests: `theme-picker.system.test.ts`.

## Where the choice is kept (2026-11-16; cookie opt-in 2026-11-24)

Ported from the Svelte reference ([spec §5.8](../../lily-design-system-svelte-theme-picker/spec/index.md#58-where-the-choice-is-kept-2026-11-16-cookie-opt-in-2026-11-24)).
With the `storageKey` / `cookieName` macro options not given, the choice is kept in `localStorage`, under `lily-{name}` (`lily-theme`), and in no cookie. A first-party cookie is kept only
when the cookie name is given, such as `lily-theme`, for a server-rendered page (2026-11-24, tasks.md P41-T5c). An empty
storage key turns `localStorage` off. Nothing is written on the first load, only when the choice changes.
