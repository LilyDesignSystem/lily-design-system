# Changelog — @lilydesignsystem/html-headless

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the package follows [Semantic Versioning](https://semver.org/).
The canonical monorepo history is in the root
[CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).

## Unreleased

- **Fixed:** `progress-circle` drew as empty at every value in the reference themes. They draw it from `--progress` (0–100), which the snippet now carries; keep it in step with `aria-valuenow`.

- **Fixed:** a themed `dial` looked the same at every value. It now sets `--dial-value` (0–100, its position within the range), which the reference themes draw; a `style` you pass is kept (in Angular, on the host element).

## 0.21.1 — 2026-12-29

- The code is unchanged from 0.21.0. Released straight to npm `latest`.

## 0.21.0 — 2026-12-28

- **Fixed:** a `.field` has `data-invalid` while its error is shown, as the component catalogs set it, so `.field[data-invalid]` styles work (tasks.md P96-T76).
- **Added:** a splitter's `data-unit-size` writes `--splitter-position` in pixels, and a tag input's `parse` property adds several tags from Enter or a paste, keeping rejected ones in the field (tasks.md P85-T9).
- **Fixed:** an `Editable` field with a `name` now sends the value shown, not a cancelled draft, and a reset restores it. A hidden field in a `PinInputDiv` group takes the whole code and is no longer counted as a digit box (tasks.md P103-T8).

## 0.20.1 — 2026-12-27

- **Fixed** nested navigation now skips unavailable controls, returns focus to the current opener after a render and keeps its path when a listener edits the reported values.

## 0.20.0 — 2026-12-27

- **Fixed:** Field descriptions and error state reach the control. Scroller video previews accept localized descriptions and respect the requested preload setting, including `none`. The default remains `auto`.

- **Changed:** the `alert-dialog` snippet has the `.alert-dialog-content` wrapper of the other catalogs (tasks.md P96-T76).
- **Fixed:** without `showModal()`, a modal inside a shadow root now makes the page around it inert, which it did not.
  A modal nested in another also stays usable when it opened before the one holding it (tasks.md P96-T54).
- **Fixed:** `ContextMenu` lost focus to the page in Firefox after a right-click: the menu is shown again after that
  click's release, and then had nothing to give focus back to on Escape, a chosen item or Tab. The menu is now written with
  `tabindex="-1"`, so it can take focus when every item is disabled (tasks.md P85-T17).
- **Fixed:** `government-banner`'s header text also has `government-banner-headline`, and `newsletter-signup`'s email field `newsletter-signup-input`, the sub-classes the other catalogs render (tasks.md P96-T76).
- **Fixed:** `search-input`: Escape clears the text and stops there, so a dialog or popup around the field stays open, through the snippet's script. WebKit did neither by itself (tasks.md P96-T60).
- **Fixed:** `expander` was a bare `<div>` with a script and nothing for it to wire. The template now has the button (`expander-trigger`) and the collapsed content (`expander-content`) (tasks.md P96-T75).
- **Added:** the `button` snippet has a focusable disabled state: with `data-disabled-focusable` and `aria-disabled="true"`, not the native `disabled`, the button stays in the tab order and a click, Enter, Space or a form's implicit submission does nothing, through the snippet's script (tasks.md P85-T15).

## 0.19.0 — 2026-12-24

- **Fixed (accessibility):** `NavigationMenu` in overflow mode: when the row widens and the focused More button goes, the first link it held takes focus. Focus was lost to the page (WCAG 2.4.3; tasks.md P98-T9).
- **Added:** `data-auto-resize` on a `text-area-input`: the field grows and shrinks with its text, never below `rows`. `data-initial-focus="first"` on a `dropdown-menu`'s menu: it opens on its first item though a later one is checked (tasks.md P85-T8, P87-T16).
- **Added:** `data-close-on-backdrop`, off by default, closes a `dialog` or `drawer` on a click on the backdrop, and a text selection dragged out does not. `data-return-focus="id"` names the element focused on closing, instead of the opener. `data-dismissible="false"` keeps an `alert-dialog` open on Escape (tasks.md P85-T16).
- **Added:** `character-counter` can count what a person sees as one character, so an emoji is 1 (`data-unit="grapheme"`; the default still counts as a native `maxlength` does), stay quiet below `data-threshold`, and use your own words through `data-counter-template` and `data-over-template` (tasks.md P85-T31).
- **Fixed (accessibility):** `editable` with no `aria-label` of its own, named by visible text instead, no longer gives its button a name ending in a comma ("Ward 4, ") after an edit (WCAG 4.1.2; tasks.md P85-T24).
- **Fixed:** in `DropdownMenu` and `ContextMenu`, Enter or Space on a disabled item (`aria-disabled="true"`) ran its action. It no longer does, and nor does it in `Menu`, `MenuBar` or a tree. The arrow keys skip disabled, hidden and inert items, Tab closes the menu and goes on from what opened it, and a letter moves to the next item that starts with it (tasks.md P87-T16, as Svelte).
- **Changed:** `check-list-item` is a label holding a native checkbox with `name` and `value`, and an optional description after the label linked with `aria-describedby`; the placeholder `aria-label` on the `<li>` is gone (tasks.md P96-T43, as Svelte's P96-T30).
- **Fixed:** `drawer`, `sheet` and `slide-out-drawer` join the shared modal stack (the same `Symbol.for` globals as the other catalogs): modals beneath the top one are inert, and without `showModal()` the page behind is inert and `aria-hidden="true"` until the last such modal closes, each element's own values given back (tasks.md P96-T43, the port of P96-T31).

## 0.18.0 — 2026-12-16

- **Added:** `Splitter` drags with a pointer (capture, cancel and lost capture handled, listeners only while dragging), takes `data-step`, and reports the settled value once per moving key press and once per drag through a `splitter-commit` event (tasks.md P85-T9).
- **Added:** `DropdownMenu` opens as the APG menu button does: Enter, Space and ArrowDown on the trigger open it on the checked item or the first, ArrowUp on the last, and a pointer opening focuses the menu itself (tasks.md P85-T8). Its trigger takes custom content, and the trigger and menu carry the `dropdown-menu-trigger` and `dropdown-menu-popup` hooks for anchor positioning.
- **Changed:** a pointer click on a `DropdownMenu` trigger now focuses the menu, not its first item; the arrow keys then move to an item (tasks.md P85-T8).
- **Breaking:** `Badge` is a live region only when asked (tasks.md P85-T5). With `live` it renders `role="status"`; without it, a static badge has no role, or `role="img"` when a `label` names it (`aria-label` is not allowed on a plain `<span>`). A badge whose content changes, such as an unread count, needs `live` to stay announced; a list of static tags is no longer one live region per tag.
- **Added:** `dialog.html` honours `data-dismissible="false"`: Escape and the native cancel request leave the dialog open, for a mandatory action (tasks.md P85-T20).
- **Breaking (renamed):** `editable-form` is now `inline-edit-form` (`EditableForm` → `InlineEditForm`, class `inline-edit-form`), tasks.md P84-T4. There is no alias: rename the old name in your code.
- **Fixed:** `inline-edit-form` no longer cancels on an Escape that a widget inside it has already handled (`event.defaultPrevented`), such as a combobox closing its list.
- **Docs:** `banner.html` shows the `aria-label` that names its region; `collection-list-item.html` says to add `data-lily-item-link` to the heading link for a whole-item link (tasks.md P83-T1).

## 0.17.0 — 2026-12-10 (new components and fixes; published under `next`)

- **Fixed:** `timeout-dialog` did not say it was modal: it now carries `aria-modal="true"` (tasks.md P50-T31).
- New: nest navigation, `nest-nav`, `nest-list`, `nest-list-item`, `nest-button` and `nest-back-button`: one level of a hierarchy shown at a time, with a way back and focus following the level (experimental; tasks.md Phase 66).

## 0.16.0 — 2026-12-01 (behaviour changes; published under `next`)

- **Fixed:** The `tab-bar` snippet's arrow keys swap in right-to-left, move on Up and Down when `aria-orientation` is vertical, and pass over a disabled tab; the snippet inlines the shared `widget-keys` and calls `attachTabs` (tasks.md P50-T25).
- The record-list snippets document the none-known conflict (P50-T29).

## 0.15.0 — 2026-11-25 (behaviour changes; published under `next`)

- **Documented:** a record list never says none are known beside an entry: use `data-status="conflict"` and your own words (HC-C17).
- **Behaviour change:** `observation-view` shows only the words of an `entered-in-error` result; `showWithdrawn`, for an authorised history view, adds its former value struck through. A result that is not final and has no `statusLabel` shows no value. A withheld or withdrawn result renders no flag, range, meter or `data-interpretation`. `registered` and `unknown` are new.
- **Behaviour change:** invalid input throws instead of being clamped or defaulted in `middle-truncation` and `wheel-picker`.
- The licence expression offers CC-BY-SA-4.0 where it offered CC-BY-NC-SA-4.0.

## 0.14.0 — 2026-11-22

- `international-patient-summary-section` takes `level` (rendered as `data-level`) and optional `meta` and `warning` slots between the heading and status and the entries, and `statusPlacement` (`"list"` leaves the status words to the record list inside); nothing renders for a slot left out.

## 0.13.0 — 2026-11-18 (breaking)

- **Breaking:** the 164 national personal identifier components (an `-input` and a `-view` for each of 82 identifier
  types) move to their own package, `@lilydesignsystem/html-headless-identifiers`. They are removed, not re-exported; this package now has the 473 other
  catalog components.
- **Migration:** install `@lilydesignsystem/html-headless-identifiers` and import the identifier components from it; their props, class hooks and behaviour
  are unchanged.

## 0.12.0 — 2026-11-16 (breaking)

- Removed (breaking): the thirteen pickers and picker buttons the radio groups supersede — `color-picker` and
  `emoji-character-picker` and the five rating and status pickers, each with its `-button`. Use the matching
  `*-radio-group` with its `*-radio-input`.
- Added: fourteen radio groups and inputs, each a `<fieldset role="radiogroup">` of native radios: `red-amber-green-`,
  `red-orange-yellow-green-blue-`, `five-face-rating-`, `five-star-rating-`, `net-promoter-score-`, `color-` and
  `emoji-character-radio-group`, each with its `-radio-input`.
- Added: `international-patient-summary` and `international-patient-summary-section` (structure only: the root adds any
  missing required section, in words; `idPrefix`).
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.11.0 — 2026-11-14

- Added: the record lists, one per section of a patient's record, sharing one never-blank status contract (`known`, `none-known`, `not-recorded`, `unavailable`, `omitted`): `record-list`, `allergy-record-list`, `medication-record-list`, `problem-record-list`, `immunization-record-list`, `procedure-record-list` and `device-record-list`, each with its `-item`.
- Added: the healthcare display components `observation-view`, `medication-view`, `decision-support-card`, `early-warning-score-view`, `age-view`, `body-map` and `numeric-rating-scale-picker`, and the `clinical-format` module (`formatQuantity` with FHIR's comparator, `ageParts`, `toIsoDuration`) where the library is TypeScript.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.10.0 — 2026-11-06

- Fixed: `horizontal-scroller` End in right-to-left now goes to the far edge, not the start.
- Fixed: `error-message` and `error-summary` have `role="alert"`, and `error-summary` has `tabindex="-1"`.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.9.0 — 2026-11-05 (breaking)

- Breaking: `tag-input` is `tag-input-div` (`tag-input-div.html`), rooted on a `<div role="group">`, with one shape in every catalog. The class `.tag-input` is `.tag-input-div`, and the field is `.tag-input-div-field`.
- Breaking: `hamburger-menu` is a `<div>` holding `.hamburger-menu-button` and `.hamburger-menu-nav`; `collapsible` is a native `<details>` with `.collapsible-summary` and `.collapsible-body`.
- Fixed: reopening `drawer`, `sheet` or `slide-out-drawer` straight after closing no longer closes it again.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.8.0 — 2026-10-23 (three components)

- New: `heatmap-chart-with-year-of-days`, `middle-truncation` (inline script) and `wheel-picker` (inline script) snippets.
- `HeatmapChartWithYearOfDays`: a `HeatmapChart` for one year of days (required `year` and `weekStart`, reflected as `data-year` and `data-week-start`; a week-column by weekday-row layout contract).
- `MiddleTruncation`: a string shortened in the middle to fit its width, keeping the start and the end; the shortened text is `aria-hidden` and the full text stays in the accessibility tree; `ellipsis` is required and has no default.
- `WheelPicker`: a vertical single-select listbox where the selection follows the cursor (arrows, Home/End, Page keys, type-ahead, optional loop).
- Contract fix: `Slider`'s documented root is `<input type="range">` (the docs said `<div>`); `aria-valuetext` documented. `Button` documents the pending-action pattern (`aria-busy`, `aria-disabled`, never `disabled`).
- The 57 reference themes style the new components. See the repository CHANGELOG (2026-10-23).

## 0.7.0 — 2026-10-14 (scrollspy, link counts)

- `ContentsNav` gains scrollspy (`spy`): the link of the section in view gets `aria-current` and `data-active`. New `components/contents-nav-spy.js` (`startScrollspy`), proved in real Chrome by `contents-nav-spy.test.js`.
- `ContentsLink` gains `count` and `countLabel`: a visible, localised count inside the link, with `data-count` (and `data-complete` at 0).

## Unreleased — 2026-10-12 (fixture markup, WebDriverIO 10)

**Fixed.** 19 components' usage comments nested a `<!-- … -->` placeholder, which closed the comment early: the rest
of the usage example rendered as live markup (a second `split-view`, `transfer-list`, `float-button`, …) followed by a
stray `-->`. The placeholders are now plain text. Tests run on WebDriverIO 10.

## Unreleased — 2026-10-11 (labels and contracts)

`radio-group` and `checkbox-group` are `<fieldset>`s; `tag` is not a live region (its label is screen-reader text). See the repository CHANGELOG (2026-10-11).

## 0.6.0 — 2026-10-06

**Breaking.** `date-range.html` is now a `<fieldset class="date-range">` holding two
`<input class="date-input" type="date">` (it was a display `<span>`). `review-date.html` is now a
`<time class="review-date" datetime>` (was a `<span>`). See the monorepo CHANGELOG.

## 0.5.0 — 2026-10-06

**16 new components (catalog 555 → 571); no breaking changes.**
Seven charts built with the graphic + optional data-table structure
introduced in the previous release: `pie-chart`, `ring-chart`,
`funnel-chart`, `candlestick-chart`, `composed-chart`, `choropleth-chart`,
`sunburst-chart`. `streaming-text` (a polite, atomic status region that goes
busy while text arrives, then announces the finished text once). `tool-call`
(a native `<details>` with `status`) and its inner parts `tool-call-name`,
`tool-call-status`, `tool-call-input`, `tool-call-output`, `tool-call-error`.
`mark` (the native `<mark>` highlight). `chat-composer` (a chat input form:
growing textarea, Enter sends, Shift+Enter inserts a line break, IME-safe, one
button that is send or stop). See the monorepo CHANGELOG for the full record
and the per-library deviations (Blazor: no plain-Enter send; Nunjucks and
HTML: markup-only `chat-composer`).

## 0.4.0 — 2026-10-05

**16 new components (catalog 539 → 555) and a breaking chart change.**
New: `one-time-password-input`, `multi-select`, `multi-select-with-extras`,
`empty-state`, `show-more`, `kbd-shortcut`, `calendar-year-table`,
`calendar-month-table`, `calendar-week-table`, `calendar-day-table`,
`thinking`, `gauge-chart`, `heatmap-chart`, `radar-chart`, `sankey-chart`,
`file-tree`.

**Breaking:** `area-chart`, `bar-chart`, `column-chart`, `line-chart` and
`scatter-chart` (and the four new charts) now render `<figure
class="{chart}">` holding a `<div class="{chart}-graphic" role="img"
aria-label>` plus an optional sibling `<div class="{chart}-data-table">`.
`role="img"` is no longer on the `<figure>`: a table inside a `role="img"`
element is presentational and was unreachable to assistive technology.
Consumer CSS or tests that targeted `figure[role=img]` must target
`.{chart}-graphic`. `aria-describedby` passed as a rest prop still lands on
the `<figure>`. See the monorepo CHANGELOG for the full record.

## 0.3.0 — 2026-10-01

**Fix: `ListboxController` is importable at last.** 0.2.0 shipped it
broken two ways (fixed in-tree 2026-09-25, `61931772d`, released here):
the `exports` map used the legacy trailing-slash folder mapping
(`"./components/": "./components/"`), which Node's strict ESM resolver
rejects with `ERR_PACKAGE_PATH_NOT_EXPORTED`, so the wildcard
`"./components/*"` replaces it; and `files` listed only
`components/*.html`, so `components/listbox-controller.js` was never in
the tarball at all. Every `@lilydesignsystem/html-*-picker` and
`html-kanban-board` imports it, so every one of them was unusable from a
real npm install.

**New: 48 national personal identifier components** (24 types ×
`-input` + `-view`, P8-T13 and P8-T15), matching the other catalogs.
Additive, hence the minor bump rather than a patch.

## 0.2.0 — 2026-09-21

**New: `ListboxController` (`components/listbox-controller.js` +
`.js.d.ts`), a real, reusable WAI-ARIA APG listbox keyboard-behaviour
module.** This catalog's own `listbox.html`/`icon-button.html` are
markup-only fragments with no working behaviour to extend (confirmed:
`listbox.html`'s behaviour script was a literal empty stub) — unlike
every other framework catalog's `Listbox`/`IconButton` components, so
there was nothing to port the other catalogs' additive-extension
pattern onto. Instead, this module extracts the ~150-line APG listbox
keyboard implementation that `lily-design-system-html-helpers`' six
`*-picker` custom elements each hand-rolled a near-identical copy of
(clamp/wrap arrow movement, Home/End, typeahead, PageUp/PageDown,
Enter/Escape/Tab-out callbacks, `aria-activedescendant` mirroring) into
one place. `theme-picker`, `locale-picker`, `text-size-picker`, and
`motion-picker` now depend on it as a real npm dependency; `share-picker`
(a disclosure of real links, not a listbox) and `date-time-picker`
(dialog/calendar grid) had no such duplication to extract and are
unaffected. Zero-consumer check: confirmed nothing else in this catalog
referenced `listbox.html`/`icon-button.html` as real components before
this change. Real-browser (wdio) test coverage was written
(`components/listbox-controller.test.js` + `.fixture.html`) but could
not be executed in the authoring sandbox (chromedriver download blocked
— confirmed pre-existing by reproducing the identical failure against
an untouched existing wdio spec); the four migrated pickers' own
existing vitest suites (368 tests, jsdom-based, no real browser needed)
all pass unchanged against the new module and are the primary
verification for this change.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-html-headless` → `@lilydesignsystem/html-headless`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-html-headless`'s last published version (`0.1.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.1.0 — 2026-08-26

First published release: the annotated semantic-HTML snippet library,
covering all 491 catalog components with per-component tests.

Numbered 0.1.0 deliberately. In-tree version numbers existed before
this release, but nothing was ever published under this name, and a
first release numbered higher would imply registry history that never
existed — the same reasoning the helper packages recorded at their
July 2026 reset. Sibling packages (svelte, react, vue) are on their
own version lines.
