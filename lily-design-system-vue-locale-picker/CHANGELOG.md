# Changelog — LocalePicker (Vue)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.4.0 — 2026-12-08

- **Behaviour change (tasks.md P48-T14b):** with `storageKey`, the starting value is no longer written to `localStorage`: nothing
  is stored on a first visit until the person chooses, as the theme picker already does. A stored choice is still restored.
- **Install change (tasks.md P50-T34):** `@lilydesignsystem/vue-headless` is a peer dependency, `>=0.12.0 <1.0.0`, no longer a dependency:
  install it beside this package, so the app and the helper share one copy.
- Licence: OGL-UK-3.0 and CC-BY-SA-4.0 join the licences you may choose from.

## 0.3.3 — 2026-11-06

- Depends on `vue-headless` ^0.8.0.

## 0.3.2 — 2026-11-05

- Depends on `vue-headless` ^0.7.0.

## 0.3.0 — 2026-10-16

- Added `v-model:open` and `disabled`, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). `update:open` is emitted once for each change the picker makes (the Vue form of `onOpenChange`); `disabled` disables the button and closes an open popup.

## 0.2.0 — 2026-10-04

**Added: hover/keyboard-focus tooltip (minor, additive).** A new
`<div class="locale-picker-tooltip" role="tooltip">` sits right after the icon button, always in the DOM and `hidden` at rest, holding the button's existing `label` text (no new props, no new English text). It is shown while the pointer is over the button or the tooltip (hoverable), or while the button has keyboard focus (`:focus-visible`); `Escape` on the button dismisses it without moving focus; it is never shown while the listbox is open. Not linked with `aria-describedby` (it would duplicate the `aria-label`). New class hook `.locale-picker-tooltip`; styling is the theme CSS's. Spec clauses §7.34–§7.39.

**Fixed: tooltip `Escape` now works wherever focus is (WCAG 1.4.13).** While the tooltip is visible a document `keydown` listener dismisses it on `Escape`, so a hover-only tooltip (focus elsewhere) is dismissable too; added only while visible, removed on hide/unmount. Spec clause §7.40.

## 0.1.3 — 2026-10-01

**Fix: dependency range on `@lilydesignsystem/vue-headless` widened
from `^0.1.0` to `^0.2.0`.** This package composes the headless `IconButton` (plus, for the listbox pickers and
kanban-board, `Listbox`) with props (`baseClass`, the active-descendant
`navigation` mode, …) that only exist in
vue-headless 0.2.0, but `^0.1.0` never resolves to a 0.2.x release,
so a fresh install got 0.1.0 and those props were dropped: Escape left
`aria-expanded="true"` and option selection never applied. Found when
the vue example app's picker e2e tests failed against the published
packages, and confirmed by forcing vue-headless 0.2.0, which made every
one pass. The same defect and fix as the Svelte catalog's 0.1.2. No
source change.

## 0.1.2 — 2026-10-01

**Icon: the default globe now follows
[Wikimedia Commons' Globe_icon.svg](https://commons.wikimedia.org/wiki/File:Globe_icon.svg).**
The old single-ellipse meridian plus equator is replaced by a full
graticule — equator, central meridian, two curved meridians, two curved
parallels — scaled onto the same `viewBox="0 0 16 16"`, `r="6"` circle
as the other page-header icons. The graticule path carries
`stroke-width="1.1"` under the circle's inherited `1.6`, keeping the
source icon's outline-to-interior weight ratio (26:18); at 1.6
throughout, six interior lines fill in at 1.05rem. Still one
`<circle>`, still `aria-hidden`, still replaced wholesale by
`children`. No API change.

## 0.1.1 — 2026-09-21

**Internal refactor: now depends on `@lilydesignsystem/vue-headless`'s
`IconButton` and `Listbox` (new `navigation="active-descendant"` mode)
instead of hand-rolling equivalent markup/keyboard logic — porting the
same refactor already made to `@lilydesignsystem/svelte-*`.** No
change to the public API, rendered markup (class names, ids, ARIA
attributes), or keyboard contract — the full existing test suite
passes unchanged, run against the refactored component with no test
edits. `Listbox`/`IconButton` gained `clamp`/`typeahead`/`pageSize`/
`activate`/`escape`/`tab-out` emits/`baseClass`/`as`/`defineExpose({ el
})` specifically to make this migration possible without any
behaviour regression — see `@lilydesignsystem/vue-headless`'s own
CHANGELOG.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-vue-locale-picker` → `@lilydesignsystem/vue-locale-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-vue-locale-picker`'s last published version (`0.2.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.2.0 — 2026-09-16

### Changed (BREAKING)

- **Default icon changed from a Unicode glyph to a bundled SVG.** The
  button's `locale-picker-icon` now renders an inline
  `<svg viewBox="0 0 16 16" aria-hidden="true">` (globe (outline circle, equator, one meridian) design,
  `stroke="currentColor"`, `stroke-width="1.6"`, round caps/joins,
  explicit `width="1.05rem" height="1.05rem"`) instead of a text glyph
  in a `<span>`. Renders identically on every platform and font stack —
  no colour-emoji fallback risk (the globe could render as a blue colour emoji without VS15), no per-glyph optical-scale correction to maintain (the
  45 root `themes/*.css` files' `--lily-picker-icon-scale` rule is
  dropped for this icon; an SVG's ink fills its own `viewBox` by
  construction). The exported glyph constant **`GLOBE_WITH_MERIDIANS`**
  (🌐 U+1F310 + U+FE0E) is **removed, not renamed** — there is
  no longer a single swappable character value to export. `children`
  still overrides the icon exactly as before.

### Fixed

- **Opening the popup no longer scrolls the page.** The `.focus()`
  calls this component makes on itself — moving focus onto the open
  panel, and back to the trigger button on close — now pass
  `{ preventScroll: true }`. Without it, a popup rendered partly
  off-screen (the shipped default CSS anchors to the left edge and
  grows rightward, which overflows a right-aligned header picker
  unless the consumer adds an `inset-inline-end` override) triggered
  the browser's default scroll-into-view, which read as the whole page
  jumping sideways the instant the picker opened.

## 0.1.1 — 2026-08-26

Metadata-only patch; no behaviour change. Ships the corrected package
metadata to the registry: the project SPDX license menu (`MIT OR
Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause`) replacing
the single-license field that contradicted the repository's
LICENSE.md, `repository`/`homepage`/`bugs` URLs, a named author, and a
description that says what the package does.

## 0.1.0 — 2026-07-30

First published release. Nothing earlier shipped, so the
accessibility hardening completed after the initial entry below is
part of 0.1.0 rather than a later version.

### Pointer-selection close is now part of the contract (2026-07-31)

#### Changed

- **Clicking an option is specified to close the listbox**, not just to
  select and apply. The behaviour was already correct — and is now
  asserted: the pointer test checks `aria-expanded="false"` and the
  list's `hidden` alongside the applied value. Only `Enter` promised the
  close before, and an untested asymmetry is one refactor away from
  becoming real: a selection that leaves `aria-expanded="true"` over a
  hidden list reports an open popup to assistive technology and makes
  every later click miss the options.

### Accessibility hardening (2026-07-29/30)

#### Changed

- **`Tab` from the open list no longer strands keyboard focus.** The
  handler hid the list while it had focus; the browser then moved focus
  to `<body>` and the default Tab restarted from the top of the
  document. Focus now goes to the trigger button first — without
  cancelling the key — so the default Tab proceeds from the picker's
  own position.
- **Typeahead follows the APG single-character rule.** A single
  character advances to the _next_ matching option, and repeating that
  character cycles through the matches; only a buffer of differing
  characters refines the match anchored on the active option.
  Previously a character that matched the active option went nowhere.

#### Added

- **`PageUp` / `PageDown`** move the active option by ten, clamped —
  an APG-optional key for long lists.

#### Fixed

- Opening with an empty option list no longer points
  `aria-activedescendant` at an id that does not exist.

#### Changed (labels)

- **Default option labels are endonyms** — each language named in
  itself, "Cymraeg" not "Welsh" — via the new exported
  `localeEndonym()` (`Intl.DisplayNames` asked _in that language_,
  deterministic, no `navigator` dependency). The English table in
  `locales.ts` becomes a fallback for runtimes without the data. The
  user who needs a language menu is the one who cannot read the page's
  language, and the exonym means nothing to them.
- **`lang` on an option is now a claim we can stand behind.** It is set
  only when the label is the derived endonym. Previously every option
  carried `lang` while showing an English label, sending screen-reader
  speech engines to the wrong voice — the English word "Arabic" read
  out by an Arabic synthesizer.

### Initial entry — 2026-07-21

Renamed from `lily-design-system-vue-locale-select`, alongside its three
sibling helpers, so the catalog reads consistently and the `*-select`
names stay with the Lily catalog components. Nothing was ever published
under the old name, so the version resets to 0.1.0 rather than
continuing the in-tree 0.4.0.

The rename is full-depth:

- Component and default export: `LocalePicker` -> `LocalePicker`.
- Class hooks: `.locale-picker*` -> `.locale-picker`,
  `.locale-picker-button`, `.locale-picker-icon`,
  `.locale-picker-list`, `.locale-picker-option`.
- Data attributes: `data-lily-locale-select*` ->
  `data-lily-locale-picker*`.
- Id helper: `nextLocaleSelectId` -> `nextLocalePickerId`.

`localeName` keeps its name -- it never said "select".

#### The package as it stands

- Headless Vue 3 locale picker: an icon button (U+1F310 GLOBE WITH
  MERIDIANS) that opens a WAI-ARIA APG listbox of locale codes.
- Applies the chosen locale to the target element as `lang` (BCP 47,
  hyphenated) and `dir` (`ltr` / `rtl`, auto-detected per script). It
  does not translate anything.
- Optional `localStorage` persistence; optional `navigator.languages`
  first-visit detection.
- Exports `LocalePicker`, `bcp47LocaleTag`, `isRtlLocale`, `localeName`,
  `matchNavigatorLanguage`, `nextLocalePickerId`, `GLOBE_WITH_MERIDIANS`,
  `defaultLocaleLabels`, `RTL_LANGUAGE_TAGS`, `RTL_SCRIPT_SUBTAGS`, and
  the `Props` / `SlotArgs` / `ChildArgs` types.
- Ships no CSS, fonts, icons, or images. SSR-safe.

## Prior history — released in-tree as `lily-design-system-vue-locale-select`

Everything below happened in-tree under the former name, and is
kept verbatim -- headings demoted one level, old names intact -- so
the record stays accurate. None of it was published to npm.

#### Unreleased

##### Changed

- **Default button glyph gains U+FE0E VARIATION SELECTOR-15**:
  `GLOBE_WITH_MERIDIANS` is now `"\u{1F310}\uFE0E"`. VS15 requests text
  presentation; without it browsers select the colour-emoji font and
  the globe renders blue, which did not match theme-picker's
  monochrome ◑ — the two controls sit together in a page header and
  should read as one set. Verified in Chromium. Consumers asserting on
  the glyph must expect the two-codepoint sequence.
- Examples renamed from the radio-group era to descriptive names
  matching theme-picker's convention — none of them had rendered
  radios, a select, or a button group since the icon-button rewrite:
  `01-radios` → `basic`, `02-select` → `custom-rendering`,
  `03-buttons` → `script-aware-glyph`, `04-rtl-demo` → `rtl-demo`,
  `05-nhs-style` → `nhs-style`, `06-with-vue-i18n` → `with-vue-i18n`,
  `07-with-paraglide` → `with-paraglide`, `08-ssr-cookie` →
  `ssr-cookie`, `09-scoped-target` → `scoped-target`, `10-combobox` →
  `combobox`. All inbound links updated.

##### Added

- Five docs bringing the file shape level with theme-picker, written
  for locale-picker rather than ported: `docs/props-reference.md`,
  `docs/styling.md`, `docs/custom-rendering.md`, `docs/recipes.md`,
  `docs/troubleshooting.md`. The topic-specific docs (`bcp47`,
  `concepts`, `i18n-integration`, `rtl`) stay as they are; there is
  deliberately no locale counterpart to theme-picker's `preloading`,
  which is about stylesheet preloading.

##### Fixed

- CHANGELOG had two entries both labelled 0.2.0. The 2026-06-15 entry
  described the same `<select>` migration that shipped in the
  2026-07-03 0.2.0 release; it is merged into that entry with its
  in-tree date noted.
- `spec/index.md` claimed "Spec version: 0.1.0" despite 0.2.0 and
  0.3.0 having shipped; now 0.3.0.

##### Changed (BREAKING)

- **The control is no longer a native `<select>`.** It is now an icon
  button that opens a WAI-ARIA APG listbox. The root element is a
  `<div class="locale-picker {class}">` containing a hidden
  `<input type="hidden" name="{name}" value="{value}">` for form
  participation, a `<button type="button" class="locale-picker-button"
aria-label="{label}" aria-haspopup="listbox" aria-expanded
aria-controls="{listId}">` wrapping
  `<span class="locale-picker-icon" aria-hidden="true">🌐</span>`, and a
  `<ul class="locale-picker-list" role="listbox" aria-label="{label}"
tabindex="-1" hidden aria-activedescendant>` of
  `<li class="locale-picker-option" role="option" aria-selected
data-active lang="{bcp47}">`.

  Motivation: a `<select>` grows to fit its longest option, and the
  built-in table has 436 of them. The icon button costs one glyph of
  width no matter how many locales you support, and the listbox is
  ordinary DOM, so consumer CSS owns every pixel of it.

  Migration notes:
  - Code that queried `select.locale-picker` must now query
    `div.locale-picker`, `button.locale-picker-button`, or
    `ul.locale-picker-list`. `$attrs` still falls through to the root,
    which is now the `<div>`; `class` still lands on the root.
  - Options are `<li role="option">`, not `<option>`. Positional
    indexing no longer needs to skip a leading placeholder.
  - Reading the active locale from the DOM means reading the hidden
    input, the `aria-selected="true"` option, or `lang` on the target
    — the same places as before, minus the `<select>`'s own value.
  - CSS targeting `.locale-picker` as a form control (`field-sizing`,
    `appearance`, and friends) no longer applies; restyle against the
    button and list hooks.

- **The `placeholder` prop is removed.** It existed only to pin the
  `<select>`'s displayed value, and there is no `<select>` left to
  pin. The `locale-picker-placeholder` class hook is gone with it.
  `label` now names **both** the button and the listbox, and — because
  the button is icon-only — it is the button's **only** accessible
  name.

- **The default slot now replaces the button glyph, not the options.**
  `SlotArgs` changes from
  `{ locales, value, setLocale, name, labelFor, tagFor, isRtl }` to
  `{ value, open, labelFor }`. The listbox, the option markup, the
  keyboard contract, and the apply lifecycle are all component-owned.
  Consumers who used the slot to render a button group or a custom
  `<select>` should render that markup alongside the component and
  bind both to the same value. Slot content is decorative and should
  be `aria-hidden="true"` or text-free, since `label` supplies the
  accessible name.

- **`name` is now the hidden input's name**, not a `<select>`'s.

##### Added

- Keyboard contract implemented per the WAI-ARIA APG listbox pattern.
  On the button: `ArrowDown` / `Enter` / `Space` open with the
  selected option active, `ArrowUp` opens with the last option active,
  and opening moves focus to the `<ul>`. On the listbox:
  `ArrowDown` / `ArrowUp` move the active option and **clamp** rather
  than wrap, `Home` / `End` jump to the ends, `Enter` / `Space`
  commit, `Escape` cancels without changing the value, `Tab` closes
  without stealing focus back, and printable characters run a
  typeahead over the labels with a 500 ms buffer reset. Clicking an
  option commits it; clicking outside or moving focus out of the root
  closes the listbox.
- `nextLocaleSelectId()` — a module-counter id generator, exported so
  the element ids are stable and SSR-safe (never `Math.random()` or
  `Date.now()`).
- `GLOBE_WITH_MERIDIANS` — the default button glyph, U+1F310
  (`&#127760;`) followed by U+FE0E VARIATION SELECTOR-15; see the
  glyph note under **Changed** above.
- `ChildArgs` — exported alias of `SlotArgs`, matching the canonical
  Svelte helper's type name.
- Acceptance clauses §7.24–§7.27 in `spec/index.md` covering the
  keyboard contract, with matching tests; §7.1–§7.6 rewritten for the
  new markup contract.

##### Unchanged

- `lang` / `dir` application, RTL auto-detection, `applyDir`,
  `target`, `localeLabels`, `localStorage` persistence,
  `navigator.languages` detection, the `change` and `update:value`
  events, `v-model:value`, initial-value resolution order, SSR
  safety, and every exported pure helper (`bcp47LocaleTag`,
  `isRtlLocale`, `localeName`, `matchNavigatorLanguage`,
  `defaultLocaleLabels`, `RTL_LANGUAGE_TAGS`, `RTL_SCRIPT_SUBTAGS`).
- **Per-option `lang` survives the rewrite.** Each
  `<li role="option">` still carries its locale's BCP 47 tag, so
  endonyms are still pronounced in their own language (WCAG 3.1.2) —
  and more reliably than before, since some OS-native select popups
  ignore `lang` on `<option>` entirely.

##### Changed (examples & docs)

- `docs/accessibility.md` rewritten around the three tradeoffs the
  new shape actually carries: the icon-only button's accessible name
  rests entirely on `label` (with a particular irony for a _language_
  picker, whose own name is written in one language); a scripted
  listbox has weaker, less uniform assistive-technology support than
  the native `<select>` it replaced, with no OS picker on mobile; and
  the 🌐 glyph renders however the user's fonts render it, up to and
  including tofu. The 0.3.0 placeholder-pinning tradeoff is gone from
  the docs along with the placeholder.
- The `.locale-picker-status` live-region guidance is **kept**, and is
  arguably more necessary now: the closed control shows only a glyph,
  so the active locale has no on-screen or announced representation at
  all. The reasoning for keeping it visible rather than `sr-only`, for
  `aria-live="polite"` over `role="alert"`, and for wrapping endonyms
  in `<span :lang="bcp47LocaleTag(locale)">` is unchanged.
- Examples 02, 03, 05, and 10 rewritten for the new slot contract;
  `examples/README.md`, `index.md`, `AGENTS.md`, `AGENTS/*.md`, and
  `docs/{concepts,rtl,ssr}.md` updated to match.

#### 0.3.0 — 2026-07-20

##### Changed (BREAKING)

- **The closed `<select>` now always reads a placeholder word rather
  than the active locale name.** Two DOM-contract changes follow:
  - A component-owned placeholder `<option class="locale-picker-option
locale-picker-placeholder" value="" selected>` is rendered as the
    **first child** of the `<select>`, in both the default and the
    custom-slot code paths. Option count is now `locales.length + 1`,
    the first option's value is `""`, and it carries no `lang`
    attribute. Tests and CSS that assume one option per locale, or
    that index options positionally, must shift by one.
  - The `<select>` element's own `value` **no longer tracks the
    selection**. On `change` the component reads the chosen code,
    resets `select.value = ""`, then applies the code. Code reading
    `selectEl.value` to learn the active locale must read the
    `v-model:value` binding or `lang` on the target instead.

  Motivation: the control now stays as narrow as the placeholder word
  instead of growing to fit the longest locale name — which matters
  for the 436-entry built-in locale table.

  Accessibility tradeoff, documented in `docs/accessibility.md`: a
  screen-reader user no longer hears the active locale announced as
  the combobox value. Consumers who need that should surface the
  active selection in visible text or a polite live region.

##### Added

- `placeholder` prop (optional `string`, defaults to the value of
  `label`) — the text of the placeholder option. Keeps the package
  i18n-clean: no hardcoded user-facing string is ever emitted.
- Acceptance clauses §7.24–§7.26 in `spec/index.md` with matching
  tests: the placeholder renders the label text and holds the
  select's value at `""` while the locale is still applied; the
  `placeholder` prop overrides the label; choosing an option applies
  it and snaps the select back to the placeholder.

##### Added (examples & docs)

- The compensating status region is now the **default pattern**, not a
  suggestion: the entry-point example and the `index.md` quick-start both
  ship a visible `<p class="locale-picker-status" aria-live="polite">`
  showing the active locale via the exported `localeName`.
  `aria-live="polite"` announces mutations only, so it stays silent on
  first paint and speaks on each change. `docs/accessibility.md`
  reframes opting _out_ as the deliberate choice and keeps an explicit
  "what this does and does not fix" note — the region announces
  transitions, it does not restore combobox value semantics.

#### 0.2.0 — 2026-07-03

##### Changed (BREAKING)

- Migrated from the radio-group "picker" rendering to a native
  `<select>` (landed in-tree 2026-06-17): the root element is now
  `<select class="locale-picker">` with one `<option class="locale-picker-option">`
  per choice, replacing the former `<fieldset role="radiogroup">` with
  `<input type="radio">` children. The package was renamed from the
  `*-picker` name to `*-select` accordingly.
- Class-hook contract changed: `locale-picker` now names the `<select>` root
  and `locale-picker-option` is the only sub-class; the radio/label sub-class
  hooks are gone.
- Keyboard interaction is the native `<select>` contract (Arrow keys,
  Home / End, first-letter typeahead) instead of radio-group cycling.
- Custom rendering (snippet / render prop / slot / template) now renders
  `<option>` elements inside the `<select>`.

##### Changed

- **Root markup migrated to a native `<select>`.** (Landed in-tree
  2026-06-15; released as part of this version.) The root element
  is now `<select class="locale-picker" aria-label="…" name="…">`
  with one `<option class="locale-picker-option" value="…" lang="…">`
  per locale code, replacing the previous grouped-control markup.
  The `<select>` carries the implicit `combobox` role and provides
  Arrow / Home / End / typeahead semantics natively, so the select
  scales to long locale lists and pops the OS-native picker on
  mobile. Each `<option>` keeps its `lang` attribute for WCAG 3.1.2
  (Language of Parts) pronunciation. The previous per-option label
  span is removed; the label text now sits directly inside the
  `<option>`, and the implicit selected-option state replaces the old
  grouped-control selection state. The default scoped slot's
  `SlotArgs` are unchanged.

##### Unchanged

- The behaviour contract: DOM application (`lang` / `dir`), optional
  `localStorage` persistence, SSR safety, and the no-hardcoded-strings
  i18n rule are as in 0.1.0.

#### 0.1.0 — 2026-06-05

Initial release.

##### Added

- `LocalePicker.vue` — Vue 3 SFC with `<script setup lang="ts">`.
  Implements the full Svelte canonical contract:
  - Renders `<select aria-label="…" name="…">` with one
    `<option lang="{tagFor(locale)}">` per locale code per WCAG 3.1.2
    (Language of Parts).
  - Sets `lang="{bcp47LocaleTag(code)}"` on the resolved target
    element (defaults to `document.documentElement`).
  - Sets `dir="rtl"` / `dir="ltr"` on the target element via
    `isRtlLocale()` auto-detection. Opt-out via `:apply-dir="false"`.
  - Optional `storageKey` persistence to `localStorage` with
    private-mode-safe try/catch.
  - Optional `detectFromNavigator` first-visit fallback via
    `navigator.languages`.
  - Two-way binding via `v-model:value`.
  - `change` event for post-apply side effects.
  - Default scoped slot for custom rendering with
    `{ locales, value, setLocale, name, labelFor, tagFor, isRtl }`.
- `locales.ts` — 436-row built-in locale-code → English-name table
  plus RTL language and script subtag sets. Byte-identical to the
  Svelte canonical helper (framework-agnostic data).
- `locales.tsv` — canonical source for `locales.ts`. Byte-identical
  to the Svelte canonical helper.
- `index.ts` barrel re-exporting `default`, `LocalePicker`,
  `bcp47LocaleTag`, `isRtlLocale`, `localeName`,
  `matchNavigatorLanguage`, `defaultLocaleLabels`,
  `RTL_LANGUAGE_TAGS`, `RTL_SCRIPT_SUBTAGS`, and the `Props` +
  `SlotArgs` types.
- `LocalePicker.test.ts` — vitest suite asserting every numbered
  acceptance criterion in `spec/index.md` §7 (23 items).
- `spec/index.md` — spec-driven contract, version 0.1.0.
- `AGENTS/` subdirectory with `api.md`, `lifecycle.md`,
  `accessibility.md`, `ssr.md`, `testing.md`.
- `docs/` subdirectory with topic guides: `accessibility.md`,
  `bcp47.md`, `concepts.md`, `i18n-integration.md`, `rtl.md`,
  `ssr.md`.
- `examples/` subdirectory: `01-radios.vue`, `02-select.vue`,
  `03-buttons.vue`, `04-rtl-demo.vue`, `05-nhs-style.vue`,
  `06-with-vue-i18n.vue`, `07-with-paraglide.vue`,
  `08-ssr-cookie.vue`, `09-scoped-target.vue`, `10-combobox.vue`,
  plus a `README.md` index.

##### Conventions

- Vue 3 Composition API, `<script setup lang="ts">`.
- Zero runtime dependencies beyond `vue`.
- SSR-safe: all DOM writes inside `onMounted` / `watch`.
- Tested under vitest + jsdom + `@vue/test-utils`.

##### Parity

This is a direct port of the Svelte canonical
`lily-design-system-svelte-locale-select` v0.1.0. The DOM contract,
BCP 47 normalisation rules, RTL detection sets, initial-value
resolution order, and apply order match clause-for-clause.

##### Notes

- The `onChange` callback prop from the Svelte canonical maps to
  the `change` Vue event. Use `@change="..."` in templates.
- The `children` snippet from Svelte maps to the default scoped
  slot in Vue. Slot args are camelCase in TypeScript, kebab-case in
  template attribute bindings (e.g. `set-locale`, `label-for`,
  `tag-for`, `is-rtl`).
- The bindable model name is `value`, not the Vue 3 default
  `modelValue`. Use `v-model:value="locale"` and not
  `v-model="locale"`.
- `target` accepts an `HTMLElement` or `null`; templates pass a
  `ref` directly (`:target="panelRef"`) since `useTemplateRef` /
  `ref()` round-trip the DOM node automatically once mounted.
