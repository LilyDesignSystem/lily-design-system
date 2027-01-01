# Changelog — @lilydesignsystem/nunjucks-headless

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the package follows [Semantic Versioning](https://semver.org/).
The canonical monorepo history is in the root
[CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).

## Unreleased

- **Added:** `controlsHtml` on the `videoPlayer` macro, for your own controls in `.video-player-controls` (tasks.md P96-T76).

- **Added:** sorting on the five table header cells: `aria-sort`, `data-sort-order` and a sort button.

- **Fixed:** `progress-circle` drew as empty at every value in the reference themes. It now sets `--progress` (0–100, how far through its range), which they draw; a `style` you pass is kept (in Angular, on the host element).

- **Fixed:** a themed `dial` looked the same at every value. It now sets `--dial-value` (0–100, its position within the range), which the reference themes draw; a `style` you pass is kept (in Angular, on the host element).

## 0.19.1 — 2026-12-29

- The code is unchanged from 0.19.0. Released straight to npm `latest`.

## 0.19.0 — 2026-12-28

- **Added:** `current` on the `sectionListItem` macro (`data-current`) (tasks.md P96-T76).
- **Fixed:** a `.field` has `data-invalid` while its error is shown, as the component catalogs set it, so `.field[data-invalid]` styles work (tasks.md P96-T76).
- **Added:** a splitter's `data-unit-size` writes `--splitter-position` in pixels, and a tag input root's `parse` property adds several tags from Enter or a paste, keeping rejected ones in the field (tasks.md P85-T9).
- **Added:** `name` and `form` on the `editable` macro. The field sends the value shown, never a cancelled draft, and a reset restores it (tasks.md P103-T8).

## 0.18.0 — 2026-12-27

- **Fixed** nested navigation now skips unavailable controls, returns focus to the current opener after a render and keeps its path when a listener edits the reported values.
- **Added:** `form` on the `inputWithMask`, `mentionsInput`, `passwordInputOrTextInputDiv`, `textAreaInputWithCharacterCounter` and `textInputWithSearch` macros, for a control outside its form (tasks.md P96-T58).

## 0.17.0 — 2026-12-27

- **Fixed:** Field descriptions and error state reach the control. Scroller video previews accept localized descriptions and respect the requested preload setting, including `none`. The default remains `auto`.
- **Changed:** `alertDialog` puts its content in `.alert-dialog-content`, as the framework catalogs do; a selector that expects a direct child of `.alert-dialog` needs that class too (tasks.md P96-T76).
- **Fixed:** `ContextMenu` lost focus to the page in Firefox after a right-click: the menu is shown again after that
  click's release, and then had nothing to give focus back to on Escape, a chosen item or Tab. The macro now writes
  `tabindex="-1"`, so the menu can take focus when every item is disabled (tasks.md P85-T17).
- **Added:** `selectWithExtras`, `multiSelectWithExtras` and `dateField` take `form`, the id of a form elsewhere on the page, as the Svelte catalog does. A `form` passed in `attributes` landed on the wrapper, where it did nothing (tasks.md P96-T76).
- **Fixed:** `governmentBanner`'s header text also has `government-banner-headline`, the sub-class the Svelte catalog renders (tasks.md P96-T76).
- **Fixed:** `searchInput`: with `widget-init.js`, Escape clears the text and stops there, so a dialog or popup around the field stays open. WebKit did neither by itself (tasks.md P96-T60).
- **Fixed:** `expander`: the button also has `expander-trigger`, the sub-class themes style; `expander-button` stays (tasks.md P96-T75).
- **Fixed:** `insetText` with a `role` in `attributes` wrote the attribute twice, and `note` won. It takes `role` now, from either, once; `false` leaves it out (tasks.md P85-T26).
- **Fixed:** a `disabledFocusable` button ran a handler the page had attached before `widget-init.js`, such as an `onclick` attribute, while disabled. The refusal now runs first (tasks.md P85-T15).
- **Added:** `progressSpinner` takes `text`, `html` or a call block, the words saying what is loading; before, it could only render an empty region with an `aria-label`, which a screen reader may never read (tasks.md P92-T3b).

## 0.16.0 — 2026-12-24

- **Fixed (accessibility):** `NavigationMenu` in overflow mode: when the row widens and the focused More button goes, the first link it held takes focus. Focus was lost to the page (WCAG 2.4.3; tasks.md P98-T9).
- **Added:** `textAreaInput` takes `autoResize` (with `widget-init.js`): the field grows and shrinks with its text, never below `rows`. `dropdownMenu` takes `initialFocus: "first"`: it opens on its first item though a later one is checked (tasks.md P85-T8, P87-T16).
- **Added:** with `widget-init.js`, `closeOnBackdrop`, off by default, closes a `dialog` or `drawer` on a click on the backdrop, and a text selection dragged out does not; `returnFocus` names the element a `dialog` or `alertDialog` focuses on closing; and `alertDialog` takes `dismissible: false`, which keeps it open on Escape (tasks.md P85-T16).
- **Fixed:** the scripts the docs tell you to import, such as `@lilydesignsystem/nunjucks-headless/components/combobox/combobox.js`, could not be loaded by Node or by a bundler that follows `exports`: the package used a form of `exports` that Node removed in version 17.
- **Added:** `characterCounter` can count what a person sees as one character, so an emoji is 1 (`unit: "grapheme"`; the default still counts as a native `maxlength` does), stay quiet below a `threshold`, and use your own words through `counterTemplate` and `overTemplate` (tasks.md P85-T31).
- **Changed (accessibility):** visible text can name every input and group, as in Svelte. `labelledBy` and `inputId` (for a `<label for>`) name the control inside `autosuggest`, `cascader`, `combobox`, `editable`, `inputWithMask`, `mentionsInput`, `multiSelectWithExtras`, `passwordInputOrTextInputDiv`, `selectWithExtras`, `textAreaInputWithCharacterCounter` and `treeSelect`; `labelledBy` names `wheelPicker` and the eight groups such as `dateRange` and `tagInputDiv`, with their unnamed fields (WCAG 2.5.3, 4.1.2; tasks.md P85-T24).
- **Fixed:** `dateTimeNowInput` wrote `aria-label` twice on its date and time fields, which is not valid HTML; `quantityInputDiv` wrote an empty one with no `label`; and `editable` with no `label` named its button "Ward 4, " (tasks.md P85-T24).
- **Fixed:** in `DropdownMenu` and `ContextMenu`, Enter or Space on a disabled item (`aria-disabled="true"`) ran its action. It no longer does, and nor does it in `Menu`, `MenuBar` or a tree. Tab closes the menu and goes on from what opened it (tasks.md P87-T16, as Svelte).
- **Added:** `check-list-item` `description` / `descriptionHtml` / `descriptionId`: text after the label, linked to the checkbox with `aria-describedby` (tasks.md P96-T43, as Svelte's P96-T30).

## 0.15.0 — 2026-12-16

- **Added:** `Splitter` drags with a pointer (capture, cancel and lost capture handled, listeners only while dragging), takes `data-step`, and reports the settled value once per moving key press and once per drag through a `splitter-commit` event (tasks.md P85-T9).
- **Added:** `DropdownMenu` opens as the APG menu button does: Enter, Space and ArrowDown on the trigger open it on the checked item or the first, ArrowUp on the last, and a pointer opening focuses the menu itself (tasks.md P85-T8). Its trigger takes custom content, and the trigger and menu carry the `dropdown-menu-trigger` and `dropdown-menu-popup` hooks for anchor positioning.
- **Changed:** a pointer click on a `DropdownMenu` trigger now focuses the menu, not its first item; the arrow keys then move to an item (tasks.md P85-T8).
- **Added:** `Alert` takes `headingLevel` (1 to 6), rendering its heading as a real heading with class `alert-heading`, and an `actions` slot after the message in `alert-actions`, for a first-load panel that needs a page heading and a warning with a retry button (tasks.md P85-T7).
- **Added:** `Alert`, `Notification` and `Toast` take `live="none"`: the role stays and no `aria-live` is rendered, so a modal manager can hide the region (tasks.md P85-T5).
- **Breaking:** `Badge` is a live region only when asked (tasks.md P85-T5). With `live` it renders `role="status"`; without it, a static badge has no role, or `role="img"` when a `label` names it (`aria-label` is not allowed on a plain `<span>`). A badge whose content changes, such as an unread count, needs `live` to stay announced; a list of static tags is no longer one live region per tag.
- **Added:** the `dialog` macro takes `dismissible: false`, rendered as `data-dismissible="false"`; `widget-init.js` then keeps the dialog open on the native cancel request (tasks.md P85-T20).
- **Breaking (renamed):** `editable-form` is now `inline-edit-form` (`EditableForm` → `InlineEditForm`, class `inline-edit-form`), tasks.md P84-T4. There is no alias: rename the old name in your code.
- **Fixed:** `inline-edit-form` no longer cancels on an Escape that a widget inside it has already handled (`event.defaultPrevented`), such as a combobox closing its list.
- **Added:** `live` and `atomic` params on every macro with a live region; `alert` gains `live`. Defaults are unchanged.
- **Added:** `collectionListItem` takes `wholeItemLink`: with `href`, the heading link carries `data-lily-item-link`, so the themes' "Whole-item link" section makes the whole item its target (tasks.md P83-T1).

## 0.14.0 — 2026-12-10 (new components and fixes; published under `next`)

- **Fixed:** `dialog`, `alert-dialog`, `file-dialog` and `timeout-dialog` with `modal` did not carry `aria-modal="true"` (tasks.md P50-T31).
- New: nest navigation, `nest-nav`, `nest-list`, `nest-list-item`, `nest-button` and `nest-back-button`: one level of a hierarchy shown at a time, with a way back and focus following the level (experimental; tasks.md Phase 66).
- **Fixed:** a disabled `quantity-input-div` with one unit still submitted `{name}-unit`: the hidden field was not disabled (tasks.md P65-T7).
  `pinInputDiv` takes `digitLabel`; the star, face and NPS macros no longer build English labels; `radioGroup` and `checkboxGroup` render a `<fieldset>`; `tag` is a `<span>` (was `<strong>`), not a live region unless `live` is set. See the repository CHANGELOG (2026-10-11).

## 0.13.0 — 2026-11-25 (behaviour changes; published under `next`)

- **Behaviour change:** a record list never says none are known beside an entry (HC-C17; it did since 0.9.0): the entry stays, and `conflictLabel`, your words for the conflict, replaces the status words as the item and the name; without it the status words go. `data-status` is then `conflict`. A refuted entry, or one entered in error, does not count.
- **Fixed:** a label with no letter or number is not words, so a blank `statusLabel` no longer shows a result without its warning (HC-C14; it did since 0.9.0).
- **Behaviour change:** `observation-view` shows only the words of an `entered-in-error` result; `showWithdrawn`, for an authorised history view, adds its former value struck through. A result that is not final and has no `statusLabel` shows no value. A withheld or withdrawn result renders no flag, range, meter or `data-interpretation`. `registered` and `unknown` are new.
- **Behaviour change:** invalid input throws instead of being clamped or defaulted in `wheel-picker`.
- The licence expression offers CC-BY-SA-4.0 where it offered CC-BY-NC-SA-4.0.

## 0.12.0 — 2026-11-22

- `international-patient-summary-section` takes `level` (rendered as `data-level`) and optional `meta` and `warning` slots between the heading and status and the entries, and `statusPlacement` (`"list"` leaves the status words to the record list inside); nothing renders for a slot left out.

## 0.11.0 — 2026-11-18 (breaking)

- **Breaking:** the 164 national personal identifier components (an `-input` and a `-view` for each of 82 identifier
  types) move to their own package, `@lilydesignsystem/nunjucks-headless-identifiers`. They are removed, not re-exported; this package now has the 473 other
  catalog components.
- **Migration:** install `@lilydesignsystem/nunjucks-headless-identifiers` and import the identifier components from it; their props, class hooks and behaviour
  are unchanged.

## 0.10.0 — 2026-11-16 (breaking)

- Removed (breaking): the thirteen pickers and picker buttons the radio groups supersede — `color-picker` and
  `emoji-character-picker` and the five rating and status pickers, each with its `-button`. Use the matching
  `*-radio-group` with its `*-radio-input`.
- Added: fourteen radio groups and inputs, each a `<fieldset role="radiogroup">` of native radios: `red-amber-green-`,
  `red-orange-yellow-green-blue-`, `five-face-rating-`, `five-star-rating-`, `net-promoter-score-`, `color-` and
  `emoji-character-radio-group`, each with its `-radio-input`.
- Added: `international-patient-summary` and `international-patient-summary-section` (structure only: the root adds any
  missing required section, in words; `idPrefix`).
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.9.0 — 2026-11-14

- Added: the record lists, one per section of a patient's record, sharing one never-blank status contract (`known`, `none-known`, `not-recorded`, `unavailable`, `omitted`): `record-list`, `allergy-record-list`, `medication-record-list`, `problem-record-list`, `immunization-record-list`, `procedure-record-list` and `device-record-list`, each with its `-item`.
- Added: the healthcare display components `observation-view`, `medication-view`, `decision-support-card`, `early-warning-score-view`, `age-view`, `body-map` and `numeric-rating-scale-picker`, and the `clinical-format` module (`formatQuantity` with FHIR's comparator, `ageParts`, `toIsoDuration`) where the library is TypeScript.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.8.0 — 2026-11-06

- Fixed: `error-message` has `role="alert"`.
- Fixed: `dropdown-menu` and `context-menu` have arrow keys; `menu/menu.js` now wires them.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.7.0 — 2026-11-05 (breaking)

- Breaking: `tag-input` is `tag-input-div` (`tagInputDiv`), rooted on a `<div role="group">`, with one shape in every catalog. The class `.tag-input` is `.tag-input-div`, and the field is `.tag-input-div-field`.
- New: `tag-input-div.js` and `hamburger-menu.js`, the behaviour of those macros.
- Breaking: `hamburger-menu` is a `<div>` holding `.hamburger-menu-button` and `.hamburger-menu-nav`, and takes `open` and `navId` instead of `expanded` and `controls`.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.6.0 — 2026-10-23 (three components)

- New: `heatmapChartWithYearOfDays`, `middleTruncation` and `wheelPicker` macros.
- `HeatmapChartWithYearOfDays`: a `HeatmapChart` for one year of days (required `year` and `weekStart`, reflected as `data-year` and `data-week-start`; a week-column by weekday-row layout contract).
- `MiddleTruncation`: a string shortened in the middle to fit its width, keeping the start and the end; the shortened text is `aria-hidden` and the full text stays in the accessibility tree; `ellipsis` is required and has no default.
- `WheelPicker`: a vertical single-select listbox where the selection follows the cursor (arrows, Home/End, Page keys, type-ahead, optional loop).
- Contract fix: `Slider`'s documented root is `<input type="range">` (the docs said `<div>`); `aria-valuetext` documented. `Button` documents the pending-action pattern (`aria-busy`, `aria-disabled`, never `disabled`).
- The 57 reference themes style the new components. See the repository CHANGELOG (2026-10-23).

## 0.5.0 — 2026-10-14 (scrollspy, link counts)

- `ContentsNav` gains scrollspy (`spy`): the link of the section in view gets `aria-current` and `data-active`. Macro params `spy`, `spyOffset`, `spyCurrent`, `spyRoot` render data attributes; new `components/contents-nav/spy.js` does the work.
- `ContentsLink` gains `count` and `countLabel`: a visible, localised count inside the link, with `data-count` (and `data-complete` at 0).

## Unreleased — 2026-10-11 (labels and contracts)

## 0.4.0 — 2026-10-06

**Breaking.** The `dateRange` macro renders a `<fieldset class="date-range">` of two date inputs; its params are now
`label`, `startLabel`, `endLabel`, `start`, `end`, `startName`, `endName`, `id`, `classes`, `attributes` (it was a
`<span>` of two `<time>`s with `startText`/`endText`/`separator`). The `reviewDate` macro renders a single
`<time class="review-date" datetime>`; its params are now `datetime`, `text`, `label`, `id`, `classes`, `attributes`
(the combined reviewed + next-review block is gone: call it twice). See the monorepo CHANGELOG.

## 0.3.0 — 2026-10-06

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

## 0.2.0 — 2026-10-05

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

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-nunjucks-headless` → `@lilydesignsystem/nunjucks-headless`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-nunjucks-headless`'s last published version (`0.1.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.1.0 — 2026-08-26

First published release: the Nunjucks macro library,
covering all 491 catalog components with per-component tests.

Numbered 0.1.0 deliberately. In-tree version numbers existed before
this release, but nothing was ever published under this name, and a
first release numbered higher would imply registry history that never
existed — the same reasoning the helper packages recorded at their
July 2026 reset. Sibling packages (svelte, react, vue) are on their
own version lines.
