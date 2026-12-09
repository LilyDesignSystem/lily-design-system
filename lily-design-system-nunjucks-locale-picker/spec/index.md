# LocalePicker — Specification (Nunjucks)

Single source of truth for the `@lilydesignsystem/nunjucks-locale-picker`
Nunjucks helper. This file drives implementation, testing, and
documentation in the spec-driven-development style: anything not in
this spec is out of scope; anything in this spec must be exercised by
a test.

Sibling files in this directory:

- `locale-picker.njk` — the macro implementation
- `locale-picker.client.js` — runtime JS that owns the lifecycle
- `locale-picker.test.ts` — vitest spec exercising every clause in §4–§7
- `locales.ts` — built-in locale-code → English-name table and RTL set,
  derived from `locales.tsv` (verbatim copy of the Svelte canonical)
- `locales.tsv` — canonical 436-row list of locale codes and English
  names (verbatim copy of the Svelte canonical)
- `index.md` — user-facing readme

The headless `@lilydesignsystem/nunjucks-headless` library does not
(yet) include a canonical `LocalePicker`; this helper is the
opinionated, reusable counterpart split into a Nunjucks macro and a
client-side JS module.

---

## 1. Goal

Give a Nunjucks-rendered application a drop-in, headless locale
select that:

1. Renders an accessible icon button that opens a listbox of available
   locales, from a Nunjucks macro.
2. **Applies the chosen locale** at runtime by setting `lang="…"` and
   `dir="ltr|rtl"` on the document root (or on a consumer-supplied
   target) via a companion client-side JS module.
3. Auto-detects script direction: RTL for locales using Arabic,
   Hebrew, Thaana, Mongolian (traditional), N'Ko, Syriac, or Adlam
   scripts.
4. Optionally persists the chosen locale to `localStorage`.
5. Optionally falls back to `navigator.language` on first visit when
   no value or storage entry is supplied.
6. Ships zero CSS — the consumer styles every visual aspect via the
   `locale-picker` class hook and the `lang` / `dir` attributes.
7. Provides BCP 47-compliant tag output. Underscores in locale codes
   (e.g. `en_US`) are converted to hyphens (`en-US`) when written to
   the `lang` attribute, per RFC 5646.

## 2. Non-goals

- **Translation.** This helper does not translate strings — only
  signals the locale via the `lang` attribute, the `onChange`
  callback, and the hidden input's value.
- **Locale negotiation.** No `Intl.LocaleMatcher` / RFC 4647
  best-fit / lookup. The optional `navigator.language` fallback uses
  a simple two-step match (see §5.3).
- **Auto-discovery.** Consumers always supply the list of available
  locale codes.
- **Bundling translation files.** No JSON / YAML / PO assets ship.
- **Eleventy-only features.** The macro runs in any Nunjucks host.
- **Custom default rendering.** The default is an icon button plus a
  `<ul role="listbox">` with one `<li role="option">` per locale. A
  `{% call %}` block replaces the button's icon, but not the list.
  Consumers who want a different control shape entirely — radios, a
  row of buttons, a native `<select>` — render their own markup and
  use the client.js pure helpers to wire it up. See `index.md`.
- **Inline `<script>` tags inside the macro output.** The client.js
  is a separate ES module loaded once per page.

## 3. Architectural decisions

- **Icon button + listbox, not a native `<select>`.** The control is an
  icon-only `<button>` that opens a `<ul role="listbox">`. This buys a
  narrow, icon-sized control and full styling control over the open
  list, at the cost of the native control's free keyboard semantics and
  its no-JS operability (see §5.8 and §6).
- **Split between macro and client.js.** The macro renders static
  HTML with `data-lily-locale-picker-*` hooks; the client.js owns both
  the listbox interaction (open/close, focus, keyboard, typeahead) and
  the apply lifecycle (lang, dir, storage, navigator, change events).
- **Ids come from a macro parameter, not a counter.** A Nunjucks macro
  is a pure template with no module-level mutable state, so it cannot
  mint an incrementing per-instance id the way the canonical Svelte
  helper does. The macro derives its id prefix from `name` instead, and
  accepts an explicit `id` override. Ids are therefore deterministic
  and SSR-safe (no `Math.random`, no `Date.now`) — but two instances
  sharing a `name` collide unless the consumer passes distinct `id`s.
- **The `lang` attribute is the source of truth** (WCAG 3.1.1, HTML
  Living Standard). The select writes there.
- **BCP 47 hyphen form on the wire.** Consumer codes can use `_` or
  `-`; the select normalises to `-` when writing to `lang`. The
  client preserves the consumer's original form when firing
  `onChange`.
- **Single `opts` object on the macro** — matches the Lily Nunjucks
  convention.
- **Vanilla ES module client.js** — no framework dependency. Exports
  `initLocalePicker(root, opts?)` and `autoInit(opts?)` plus pure
  helpers (`bcp47LocaleTag`, `isRtlLocale`, `localeName`,
  `matchNavigatorLanguage`, `defaultLocaleLabels`,
  `RTL_LANGUAGE_TAGS`, `RTL_SCRIPT_SUBTAGS`).
- **SSR-safe.** Macro is a pure template; client.js guards every DOM
  read/write.

## 4. Public API

### 4.1 Macro parameters

`{% from "./locale-picker.njk" import localePicker %}` then
`{{ localePicker(opts) }}`.

| Key                   | Type                    | Required | Default                  | Purpose                                                                                                                                  |
| --------------------- | ----------------------- | -------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `label`               | `string`                | yes      | —                        | Accessible name for BOTH the button and the listbox (`aria-label`). The button is icon-only, so this is the only accessible name it has. |
| `locales`             | `array<string>`         | yes      | —                        | Available locale codes (e.g. `["en", "en_US", "fr", "ar"]`).                                                                             |
| `value`               | `string`                | no       | `""`                     | Initial locale. Emitted as `data-lily-locale-picker-value` for the client to read (see §4.2).                                            |
| `defaultValue`        | `string`                | no       | `""`                     | Initial locale when nothing else is supplied at runtime.                                                                                 |
| `storageKey`          | `string`                | no       | `""`                     | If non-empty, the client.js persists to `localStorage`.                                                                                  |
| `detectFromNavigator` | `boolean`               | no       | `false`                  | If true, the client.js resolves `navigator.languages` on first init.                                                                     |
| `name`                | `string`                | no       | `"locale"`               | Hidden-input `name`, AND the default id prefix.                                                                                          |
| `applyDir`            | `boolean`               | no       | `true`                   | If false, the client.js never writes `dir`.                                                                                              |
| `localeLabels`        | `object<string,string>` | no       | `{}`                     | Optional pretty labels per locale code.                                                                                                  |
| `id`                  | `string`                | no       | `"locale-picker-{name}"` | Id prefix for the listbox (`{id}-list`) and its options (`{id}-option-{i}`). Pass an explicit value when two instances share a `name`.   |
| `classes`             | `string`                | no       | `""`                     | Extra CSS classes on the root `<div>`.                                                                                                   |
| `attributes`          | `object`                | no       | —                        | Extra HTML attributes spread onto the root.                                                                                              |

The `placeholder` parameter was **removed** in the icon-button release.
There is no `<select>` left to pin a placeholder onto, and the closed
control now shows an icon rather than any word.

A `{% call %}` block body replaces the default icon inside the button
— the Nunjucks equivalent of the canonical helper's `children`:

```njk
{% call localePicker({label: "Language", locales: locales}) %}
  <svg class="my-icon" aria-hidden="true" viewBox="0 0 16 16">…</svg>
{% endcall %}
```

The block replaces only the icon. It does not render options, and it
must not supply the accessible name — that stays on `aria-label`.

### 4.2 DOM contract (macro output)

```html
<div
  class="locale-picker {classes}"
  data-lily-locale-picker-root
  data-lily-locale-picker-name="{name}"
  data-lily-locale-picker-storage-key="{storageKey}"
  data-lily-locale-picker-default-value="{defaultValue}"
  data-lily-locale-picker-detect-from-navigator="{true|false}"
  data-lily-locale-picker-apply-dir="{true|false}"
  data-lily-locale-picker-value="{value}"
  {…attributes}
>
  <input
    type="hidden"
    name="{name}"
    value="{selected}"
    data-lily-locale-picker-input
  />
  <button
    type="button"
    class="locale-picker-button"
    aria-label="{label}"
    aria-haspopup="listbox"
    aria-expanded="false"
    aria-controls="{id}-list"
    data-lily-locale-picker-button
  >
    <svg class="locale-picker-icon" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" width="1.05rem" height="1.05rem"><circle cx="8" cy="8" r="6"/><path stroke-width="1.1" d="M2 8h12M8 2v12M3.35 4.3a8 8 0 0 0 9.3 0M12.65 11.7a8 8 0 0 0-9.3 0M7.54 2.15a7.7 7.7 0 0 0 0 11.7M8.46 13.85a7.7 7.7 0 0 0 0-11.7"/></svg>
  </button>
  <div class="locale-picker-tooltip" role="tooltip" id="{id}-tooltip" hidden>{label}</div>
  <ul
    class="locale-picker-list"
    id="{id}-list"
    role="listbox"
    aria-label="{label}"
    tabindex="-1"
    hidden
    data-lily-locale-picker-list
  >
    <li
      class="locale-picker-option"
      id="{id}-option-{i}"
      role="option"
      aria-selected="true|false"
      data-value="{locale}"
      data-lily-locale-picker-derive   <!-- only when no consumer label -->
    >
      {localeLabels[locale] or locale}
    </li>
  </ul>
</div>
```

**Tooltip.** `.locale-picker-tooltip` is a sibling right after the icon button, always in the markup, `hidden` at rest, holding the button's `label` text (no new macro argument, no new English). `client.js` shows it while the pointer is over the button or over the tooltip itself (hoverable) and while the button has keyboard focus (`:focus-visible`; a mouse click's focus does not count); `Escape` dismisses it without moving focus, wherever focus is while the tooltip is visible (a document-level `keydown` listener exists only while it is shown, so pointer-hover-only works too; WCAG 1.4.13), until the pointer re-enters or focus leaves and returns; it is never shown while the listbox is open. It is purely visual: the text duplicates the button's `aria-label`, so it is deliberately **not** linked with `aria-describedby` (that would announce the name twice). Position and appearance are consumer/theme CSS, via the `hidden` attribute. Canonical reference: the Svelte helper's Tooltip paragraph.

- The root is a `<div>` carrying the `locale-picker` class hook plus the
  consumer's `classes`; `attributes` spread onto it.
- The button icon is a bundled globe-outline SVG (`viewBox="0 0 16
16"`), not a Unicode character (reversed 2026-09-16 — see §9),
  wrapped in `aria-hidden="true"`. The accessible name comes from
  `aria-label` alone — the icon is never the name. (Historical note,
  selector). Verified in Chromium.
- Options without a consumer label are marked
  `data-lily-locale-picker-derive` and render the raw code as a
  pre-hydration fallback — a template cannot ask ICU for anything. The
  client upgrades each marked option to the language's endonym
  (falling back to the built-in English table, then the raw code) and
  sets `lang="{tagFor(locale)}"` (BCP 47 hyphen form, WCAG 3.1.2,
  Language of Parts) ONLY when the text really is the endonym — see
  §5.4. The macro itself emits NO `lang`: a raw code is not text in
  that language. The button and the `<ul>` never carry `lang` — they
  are chrome, not content.
- `data-lily-locale-picker-value` is emitted **only when `opts.value`
  is non-empty**; it remains the sole channel by which the consumer's
  `value` prop reaches the client. It is a data attribute rather than
  baked-in control state precisely so the browser paints nothing the
  client will have to correct.
- The macro resolves a server-side `selected` code as
  `value or defaultValue or ("en" if present else locales[0])`. It
  marks exactly ONE option `aria-selected="true"` and every other
  option `aria-selected="false"`, and pre-fills the hidden input with
  it. `storageKey` and `navigator.languages` are client-only inputs, so
  the client may resolve a different code after it runs; that is
  expected, and the listbox is closed while it happens.
- The listbox renders `hidden`, the button renders
  `aria-expanded="false"`, no option carries `data-active`, and the
  list carries no `aria-activedescendant`. Those are all client-owned,
  open-state concerns.
- Option ids are deterministic: `{id}-option-{index}`, where `id`
  defaults to `locale-picker-{name}`. No `Math.random`, no `Date.now`,
  so server and client markup always agree.
- The hidden `<input>` preserves form participation and the `name`
  prop. It is pre-filled server-side with the consumer-form code (not
  the BCP 47 form), so a form submitted without any JS still carries a
  locale.
- The macro output contains NO inline `<style>` and NO `<script>`.

### 4.3 Client.js exports

`locale-picker.client.js` is an ES module exporting:

| Export                                      | Type                                             | Purpose                                                                                                                                         |
| ------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `bcp47LocaleTag(locale)`                    | `(string) => string`                             | `en_US` → `en-US`.                                                                                                                              |
| `isRtlLocale(locale)`                       | `(string) => boolean`                            | See §5.6.                                                                                                                                       |
| `localeName(locale)`                        | `(string) => string`                             | Lookup in built-in table.                                                                                                                       |
| `localeEndonym(locale)`                     | `(string) => string`                             | The language's own name for itself, via `Intl.DisplayNames` asked _in that language_; `""` when the runtime has no data or echoes the tag back. |
| `derivedLocaleLabel(locale)`                | `(string) => string`                             | endonym → English table → raw code (§5.4).                                                                                                      |
| `matchNavigatorLanguage(navLangs, locales)` | `(string[], string[]) => string`                 | First match, "" if none.                                                                                                                        |
| `defaultLocaleLabels`                       | `Record<string, string>`                         | Built-in 436-row table.                                                                                                                         |
| `RTL_LANGUAGE_TAGS`                         | `Set<string>`                                    | Base subtag RTL set.                                                                                                                            |
| `RTL_SCRIPT_SUBTAGS`                        | `Set<string>`                                    | Script subtag RTL set.                                                                                                                          |
| `initLocalePicker(root, opts?)`             | `(HTMLElement, object?) => {setLocale, destroy}` | Wire one rendered root.                                                                                                                         |
| `autoInit(opts?)`                           | `(object?) => Array<{setLocale, destroy}>`       | Wire every root on the page.                                                                                                                    |

Optional `opts`:

- `onChange(code)` — fired once per applied change; receives the
  consumer-form code.
- `target` — element receiving `lang` and `dir` (defaults to
  `document.documentElement`).

`initLocalePicker` returns a controller with `setLocale(code)` and
`destroy()`. `destroy()` removes every event listener the module
attached, including the one on `document`; the applied DOM is left
as-is. The function returns an inert controller (both methods no-ops)
when `document` is undefined, when `root` is falsy, or when the
expected button / listbox children are missing.

## 5. Behaviour

### 5.1 BCP 47 tag normalisation

`bcp47LocaleTag(locale)` replaces every `_` with `-`. No case
normalisation is applied.

### 5.2 Initial value resolution (client-side, on `initLocalePicker`)

The initial locale is the first non-empty value of:

1. The root's `data-lily-locale-picker-value` attribute (i.e.
   the consumer's `value` prop). The macro omits the attribute
   entirely when `opts.value` is unset, so an absent attribute reads
   as `""` and falls through.
2. `localStorage.getItem(storageKey)` (only if `storageKey` is set
   and the read does not throw).
3. `matchNavigatorLanguage(navigator.languages, locales)` (only if
   `detectFromNavigator` is true).
4. The root's `data-lily-locale-picker-default-value`.
5. `"en"` if present among the rendered option values.
6. The first option's `data-value`, or `""` if none.

### 5.3 Navigator-language matching

When `detectFromNavigator` is true, the client inspects
`navigator.languages` (falling back to `[navigator.language]`) and
matches each entry against the rendered option values in order. For
each entry:

1. Exact match (treating `-` and `_` as equivalent, case-insensitive).
2. Language-only match: if `nav` is `xx-YY`, try `xx`. The first
   `locales` entry whose language matches wins.

If no entry matches, falls through to step 4 of §5.2.

### 5.4 Labels and the `lang` attribute

Default option labels are endonyms — each language named in itself,
"Cymraeg" not "Welsh" — resolved by `localeEndonym()` via
`Intl.DisplayNames` asked _in that language_. The user who needs a
language menu is the one who cannot read the page's language, and the
exonym means nothing to them. Resolution order: `localeLabels`
(consumer) → endonym → built-in English table → the raw code
(`derivedLocaleLabel` implements the derived tail). The endonym
lookup is deterministic (no `navigator` dependency), so every runtime
with the same ICU data renders the same label.

The split between macro and client: the macro renders consumer labels
verbatim, and for the rest renders the raw code as a pre-hydration
fallback, marked `data-lily-locale-picker-derive` — a Nunjucks
template cannot ask ICU for anything. `initLocalePicker` upgrades
every marked option through `derivedLocaleLabel` before it captures
the typeahead labels, so typeahead searches what the user sees.

Each option's `lang` attribute is a claim about the language of the
option's **text**, and is made only when the text is the endonym the
client derived: then a screen reader may correctly switch voice. A
consumer label's language is unknown, the English fallback is
English, and a raw code is not prose at all, so those options carry
no `lang` — the English word "Arabic" must never be handed to an
Arabic speech engine.

(The helper still exposes `defaultLocaleLabels` from `locales.ts`;
consumers can pass entries from it as `localeLabels` when they
deliberately want exonyms — accepting that consumer-labelled options
carry no `lang`.)

### 5.5 Applying a locale

Applying a locale `code` performs, in order:

1. Resolve the target element (defaults to `document.documentElement`).
2. Set `target.lang = bcp47LocaleTag(code)`.
3. If `applyDir` is true, set `target.dir = isRtlLocale(code)
? "rtl" : "ltr"`.
4. If `storageKey` is non-empty, write `code` to `localStorage`.
5. Mirror `code` (consumer form) into the hidden input's `value`, and
   re-derive every option's `aria-selected` so exactly one reads
   `"true"`.
6. Call `opts.onChange?.(code)` if supplied (consumer-form code).

Applying is **idempotent**: a locale already applied is a no-op, so none
of the steps above repeat and `onChange` does not re-fire. `setLocale` on
the returned controller _is_ this function, so without the guard a
consumer that mirrors the value back from `onChange` re-enters it
forever.

The client.js attaches listeners for `click` and `keydown` on the
button, `click` and `keydown` on the listbox, `focusout` on the root,
and `click` on `document` (for click-outside dismissal). Choosing an
option — by click or by `Enter` / `Space` — applies the code and
closes the listbox. `setLocale` on the returned controller performs
the same apply without touching open state.

Note that `aria-selected` tracks the APPLIED locale, not the active
option. Moving the active option with the arrow keys changes
`data-active` and `aria-activedescendant` only; nothing is selected
until the user commits.

### 5.5.1 Open / close

Opening sets `list.hidden = false`, `aria-expanded="true"`, seeds the
active option, and moves focus to the `<ul>`. Opening an EMPTY list
seeds the active index at -1, so `aria-activedescendant` is absent
rather than pointing at an id that does not exist. Closing sets
`list.hidden = true`, `aria-expanded="false"`, clears `data-active`
and `aria-activedescendant`, and — except when the close was caused
by a click outside or focus leaving the root — returns focus to the
button. On `Tab` the focus move to the button happens FIRST, without
cancelling the key: hiding the focused list would drop focus to
`<body>` and the browser's default Tab would restart from the top of
the document.

### 5.5.2 Keyboard contract (WAI-ARIA APG listbox)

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
| `PageUp` / `PageDown`   | Move the active option by ten, clamped — an APG-optional key for long locale lists.                                                                                                                                                                                                                                                                          |
| `Tab`                   | Close and move on — focus goes to the button first, without cancelling the key, so the browser's default Tab proceeds from the picker's position rather than from `<body>`.                                                                                                                                                                                  |
| Printable character     | APG typeahead over the option labels: a single character advances to the NEXT option starting with it, and repeating that character keeps cycling through its matches; only a buffer of differing characters refines the match, anchored at the active option. The buffer resets 500 ms after the last keystroke. Chords with Ctrl / Meta / Alt are ignored. |

Pointer behaviour: clicking an option selects it, applies it, and closes the listbox — the same close
`Enter` performs; clicking the button
toggles; clicking outside the root closes; focus leaving the root
closes.

### 5.6 RTL detection

`isRtlLocale(locale)` returns `true` when:

1. The locale string contains one of the RTL script subtags as a
   case-insensitive component separated by `-` or `_`: `Arab`,
   `Hebr`, `Mong`, `Nkoo`, `Syrc`, `Thaa`, `Adlm`. **OR**
2. The leading language subtag (before the first `-` or `_`) is one
   of: `ar`, `arc`, `ckb`, `dv`, `fa`, `he`, `iw`, `ji`, `ks`,
   `ku`, `mzn`, `ps`, `sd`, `ug`, `ur`, `yi`.

### 5.7 SSR

Macro renders deterministic markup; no DOM access at template time.
Client.js touches `document` only after `initLocalePicker(root)` is
called.

### 5.8 The no-JS story

**The control is not operable before the client JS runs.** The button
is inert: it has no handler, so it will not open the listbox, and the
listbox stays `hidden`. This is a genuine regression from the native
`<select>` this helper used to render, which was fully usable with no
JS at all. The only no-JS affordance that survives is the pre-filled
hidden input, which lets a form submit still carry a locale — a submit
path, not a choice path. Consumers for whom no-JS operability is a
hard requirement should render their own `<select>` and wire it with
the exported pure helpers. See [docs/ssr.md](../docs/ssr.md).

## 6. Accessibility

- The button carries `aria-haspopup="listbox"`, `aria-expanded`, and
  `aria-controls`; the `<ul>` carries `role="listbox"`; each `<li>`
  carries `role="option"` and an explicit `aria-selected`.
- The active option is conveyed with `aria-activedescendant` on the
  focused `<ul>`, per the APG listbox pattern — focus itself stays on
  the `<ul>`.
- `aria-label` is the ONLY accessible name the button has, because the
  icon is `aria-hidden`. A missing or vague `label` leaves the
  control effectively unnamed.
- An option carries `lang="{tagFor(locale)}"` (WCAG 3.1.2, Language of
  Parts) only when its text is the client-derived endonym, so that
  name is pronounced in its own language; consumer-labelled options
  and raw-code fallbacks make no such claim (§5.4). The button and
  the `<ul>` deliberately never carry `lang`.
- A custom listbox has weaker and less consistent assistive-technology
  support than a native `<select>`. (The old glyph-font-rendering
  tradeoff no longer applies: the icon is a bundled SVG, not a
  Unicode character — reversed 2026-09-16.) Stated in
  [docs/accessibility.md](../docs/accessibility.md).
- The document root receives `lang` and (by default) `dir` (WCAG
  3.1.1 and 1.4.10).
- WCAG 2.2 AAA is the target.

## 7. Testing acceptance criteria

`locale-picker.test.ts` must assert every numbered item below.
Tests run under vitest + jsdom. Items 1–6 exercise the macro via
`nunjucks.renderString`; items 7–12 exercise the pure helpers;
items 13–27 exercise the client.js lifecycle and the listbox
interaction against a jsdom document populated from the macro output;
items 28–35 cover the server-rendered listbox state and the keyboard
contract; items 36–40 are the accessibility-hardening clauses ported
from the canonical Svelte spec's §7.28–§7.32.

### 7.1 Markup contract (macro)

1. Macro renders a `<div class="locale-picker">` root containing a
   `<button type="button">` with `aria-haspopup="listbox"`,
   `aria-expanded="false"`, and `aria-controls` pointing at a
   `<ul role="listbox" tabindex="-1">`. The button renders the default
   SVG icon inside an `aria-hidden` `<svg>`, so the icon is never the
   accessible name.
2. `aria-label` equals the supplied `label` on BOTH the button and the
   listbox.
3. Macro renders one `<li role="option">` per entry in `locales`; the
   hidden input carries the supplied `name`.
4. Each option carries its locale code on `data-value` and a unique,
   deterministic id; re-rendering the same macro call yields the same
   ids. An explicit `id` namespaces `{id}-list` and `{id}-option-{i}`.
5. The macro emits no `lang`; after `initLocalePicker`, options whose
   text is the derived endonym carry `lang` in BCP 47 hyphen form.
   The button and the `<ul>` never carry `lang`.
6. `localeLabels[code]` overrides the default option text; missing
   entries render the raw code server-side as the pre-hydration
   fallback (the client upgrades them per §5.4).

### 7.2 Pure helpers

7. `bcp47LocaleTag("en_US")` === `"en-US"`.
8. `bcp47LocaleTag("zh_Hant_TW")` === `"zh-Hant-TW"`.
9. `bcp47LocaleTag("en")` === `"en"`.
10. `isRtlLocale("ar")`, `isRtlLocale("he_IL")`, and
    `isRtlLocale("uz_Arab_AF")` are all `true`.
11. `isRtlLocale("en")` and `isRtlLocale("fr_CA")` are both `false`.
12. `localeName("en_US")` returns `"English (United States)"` from
    the built-in table.

### 7.3 Client.js locale application

13. After `initLocalePicker(root)`, `target.lang` (defaulting to
    `document.documentElement`) is the BCP 47 form of the resolved
    initial locale.
14. After init, `target.dir` is `"rtl"` for an RTL initial locale.
15. When `applyDir` is `false`, the `dir` attribute is not written.
16. Choosing a different option updates `lang`, `dir`, the hidden
    input's value, and fires `onChange` with the new locale code in
    its consumer form (not the BCP 47-normalised tag).
17. A custom `target` element receives `lang` and `dir` instead of
    `document.documentElement`.

### 7.4 Initial-value resolution

18. When `storageKey` is set, the active code is written to
    `localStorage` and read back on a fresh init.
19. When the macro renders `value` as a non-empty prop, the root
    carries `data-lily-locale-picker-value="{value}"` and the
    initial-value resolution uses the supplied value (skipping
    storage, navigator, and defaults).
20. When `detectFromNavigator` is true and `navigator.languages`
    contains a supported locale, the client resolves to that
    locale.
21. When `detectFromNavigator` is true and only a language-only
    match is available, the client resolves to the language-only
    locale.

### 7.5 Spread, caller, autoInit

22. Extra attributes spread through onto the root `<div>`.
23. `autoInit()` wires every `[data-lily-locale-picker-root]` on
    the page, and distinct `name`s yield distinct id namespaces.
24. A `{% call %}` block body replaces the default icon inside the
    button; `aria-label` still carries the accessible name.
25. `destroy()` detaches every listener the module attached.

### 7.6 Server-rendered listbox state

These replace the retired placeholder contract. There is no
placeholder and no `<select>` to pin, so the meaningful pre-hydration
invariants are that the listbox is closed and that exactly one option
is marked selected.

26. `data-lily-locale-picker-value` carries `opts.value` and is the
    sole channel by which it reaches the client;
    `initLocalePicker(root)` resolves the initial locale from it.
27. When `opts.value` is unset, the root carries no
    `data-lily-locale-picker-value` attribute at all.
28. In the server markup, before any JS runs, the listbox is `hidden`,
    the button is `aria-expanded="false"`, no option carries
    `data-active`, and the list carries no `aria-activedescendant`.
29. In the server markup exactly ONE option has
    `aria-selected="true"` and every other option has an explicit
    `aria-selected="false"`. With `opts.value` set it is that value;
    with no value it is `"en"` when present, else `locales[0]`.
30. The hidden input is pre-filled server-side with the resolved
    consumer-form code, so a no-JS form submit still carries a locale.

### 7.7 Keyboard contract

31. On the button, `ArrowDown` / `Enter` / `Space` open the listbox,
    set `aria-expanded="true"`, and move focus to the `<ul>`;
    `ArrowUp` opens with the LAST option active.
32. Opening seeds the active descendant on the selected locale.
    `ArrowDown` / `ArrowUp` move it and clamp at both ends rather than
    wrapping; `Home` / `End` jump to the first / last option.
33. `Enter` and `Space` on the listbox select the active option, apply
    it, close the listbox, and return focus to the button.
34. `Escape` closes and returns focus without changing the locale and
    without firing `onChange`. `Tab` closes and puts focus on the
    button, so the browser's default Tab proceeds from the picker's
    position.
35. Printable characters run a typeahead over the option labels; the
    buffer accumulates across keystrokes and resets 500 ms after the
    last one; chords with Ctrl / Meta / Alt are ignored. Clicking an
    option selects it, clicking the button toggles, clicking outside
    closes, and focus leaving the root closes. `aria-selected` follows
    the applied locale rather than the merely-active option.

### 7.8 Accessibility hardening

Ported from the canonical Svelte spec's §7.28–§7.32.

36. `Tab` from the open list puts focus on the button BEFORE closing,
    without cancelling the key, so the browser's default Tab proceeds
    from the picker's position rather than from `<body>`.
37. `lang` is claimed only when the label is the derived endonym:
    consumer-labelled options and raw-code fallbacks carry no `lang`;
    the macro marks only unlabelled options
    `data-lily-locale-picker-derive`; `localeEndonym` never echoes the
    tag back; `derivedLocaleLabel` resolves endonym → English table →
    raw code (§5.4).
38. A repeated typeahead character cycles through its matches (the
    search starts at the option after the active one, wrapping once);
    a buffer of differing characters refines the match anchored at the
    active option.
39. `PageUp` / `PageDown` move the cursor by ten, clamped.
40. An empty list opens without `aria-activedescendant`.
41. An `onChange` that mirrors the value back through `setLocale`
    does not re-enter apply: it fires once per changed value.
42. Every focus move the component makes on its own (opening the
    listbox, returning focus to the button on close/Tab) passes
    `{ preventScroll: true }`, so a listbox rendered partly off-screen
    by unstyled/un-overridden positioning CSS never forces the browser
    to scroll the whole page into view.
43. Renders `.locale-picker-tooltip` (`role="tooltip"`) as a sibling right after the icon button, holding the button's label, `hidden` at rest, and the button carries no `aria-describedby`.
44. Pointer over the button shows it; leaving hides it.
45. It stays visible while the pointer is over the tooltip itself.
46. Keyboard focus on the button (`:focus-visible`) shows it; blur hides it; mouse-induced focus does not.
47. `Escape` on the button dismisses it without moving focus; re-entering shows it again.
48. It is never shown while the listbox is open.
49. Initialising the same root twice replaces the first tooltip wiring rather than doubling it.
50. Pointer hover shows the tooltip with focus elsewhere; Escape pressed on `document.body` or another element dismisses it (without `preventDefault`, without moving focus), and the document `keydown` listener exists only while the tooltip is visible (removed on hide, `destroy()` and re-init).

## 8. Out-of-scope (future)

- A complementary `LocaleView` helper.
- An `Intl.LocaleMatcher` / RFC 4647 lookup integration.
- A built-in `Accept-Language`-header server helper.

## 9. Tracking

- Package directory:
  `lily-design-system-nunjucks-locale-picker/` (top-level subproject; until 2026-10-10 inside `lily-design-system-nunjucks-helpers/`)
- Spec version: 0.1.0
- Created: 2026-06-05
- License: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B
  (or contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;
- **2026-09-16**: default icon changed from the Unicode glyph U+1F310
  GLOBE WITH MERIDIANS + U+FE0E (exported as `GLOBE_WITH_MERIDIANS`) to
  a bundled outline SVG. Maintainer-directed, applied to all five
  page-header pickers the same day. The glyph constant was removed,
  not renamed.
- Canonical locale list: [locales.tsv](../locales.tsv) — 436 codes

## Open state and disabled (2026-10-16)

Macro params `open?: boolean` and `disabled?: boolean`; client option `onOpenChange(open)`, a bubbling `openchange` event (`detail`: the new state) and the controller methods `isOpen()`, `setOpen(next)` and `setDisabled(next)`. Idiom: the macro renders the state (a popup rendered open has `aria-expanded="true"` and no `hidden`; `disabled` wins and renders a closed popup), the client reads it as the initial state and never reports it, and the callbacks and methods carry changes after that. `setOpen` is state only (focus does not move); the keys and the pointer still move it. Tests: "open state and disabled".

## First visit (tasks.md P48-T14b)

With `storageKey`, nothing is written to `localStorage` until the person chooses: the starting value (stored, detected or default) is
not stored, as the theme picker. A stored choice is still restored.
