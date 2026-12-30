# Changelog — @lilydesignsystem/react-headless

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the package follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Added:** sorting on the five table header cells: `aria-sort`, `data-sort-order` and a sort button.

- **Fixed:** `progress-circle` drew as empty at every value in the reference themes. It now sets `--progress` (0–100, how far through its range), which they draw; a `style` you pass is kept (in Angular, on the host element).

- **Fixed:** a themed `dial` looked the same at every value. It now sets `--dial-value` (0–100, its position within the range), which the reference themes draw; a `style` you pass is kept (in Angular, on the host element).

## 0.21.1 — 2026-12-29

- The code is unchanged from 0.21.0. Released straight to npm `latest`.

## 0.21.0 — 2026-12-28

- **Fixed:** `GoToTop` and `SectionLink` link to `#top` when no `href` is given, as the other catalogs do; before, the `<a>` had no `href`, so the keyboard could not reach it (tasks.md P96-T76).
- **Added:** `current` on `SectionListItem` (`data-current`) (tasks.md P96-T76).
- **Fixed:** a `SortableListItem` moved up and pressed again at once no longer loses the key in Firefox, which lays the moved row out late (tasks.md P77-T1).
- **Added:** `name` and `form` on `PinInputDiv` and `Editable`. A form now submits the code, or the value shown, and a reset restores it; before, what was typed was left out (tasks.md P103-T8).

## 0.20.0 — 2026-12-27

- **Fixed** nested navigation now skips unavailable controls, returns focus to the current opener after a render and keeps its path when a listener edits the reported values.
- **Added:** `name` and `form` on `InputWithMask`, `MentionsInput`, `PasswordInputOrTextInputDiv`, `TextAreaInputWithCharacterCounter` and `TextInputWithSearch`. They go on the inner control, so a form now submits what was typed; before, `name` landed on the wrapper and the value was left out (tasks.md P96-T58).

## 0.19.0 — 2026-12-27

- **Fixed:** Field descriptions and error state reach the control. Scroller video previews accept localized descriptions and respect the requested preload setting, including `none`. The default remains `auto`.
- **Fixed:** your `aria-describedby`, `aria-invalid`, `aria-errormessage`, `aria-label` and `aria-labelledby` on `Editable`
  stayed on its wrapper, where a screen reader does not read them. They now go to its button and input, as in Svelte.
- **Fixed:** an `aria-describedby` you pass to `AlertDialog`, `Coachmark`, `PopconfirmDialog`, `DateField` or
  `SignaturePad` replaced its description, error or attestation. It is now read after it, as in Svelte (tasks.md P96-T46).
- **Fixed:** an `aria-describedby` you pass to `Field` replaced the description and error ids on `as="fieldset"`, so
  neither was read. It is now read after them. On a plain field it goes to the control, as in Svelte, not the wrapper
  (a wrapper with a `role` keeps it) (tasks.md P96-T46).
- **Fixed:** `ContextMenu` lost focus to the page in Firefox after a right-click: the menu is shown again after that
  click's release, and then had nothing to give focus back to on Escape, a chosen item or Tab. With every item disabled it
  no longer focuses a disabled one (tasks.md P85-T17).
- **Fixed:** `InfoState` renders the sub-classes themes style (`info-state-illustration`, `-title`, `-description`, `-action`); it had none. `GovernmentBanner`'s header text also has `government-banner-headline`, as in Svelte (tasks.md P96-T76).
- **Fixed:** `MentionsInput` with a controlled `expanded` lost keystrokes in Chromium and WebKit: typing `@ad` left `d` and the list never opened. Its `onExpandedChange` and `onQuery` calls during typing now come with `onInput` (tasks.md P96-T77).

## 0.18.0 — 2026-12-24

- **Fixed (accessibility):** `NavigationMenu` in overflow mode: when the row widens and the focused More button goes, the first link it held takes focus. Focus was lost to the page (WCAG 2.4.3; tasks.md P98-T9).
- **Added:** `Tooltip` takes `trigger`, the element itself, for one with no id, in a portal or a shadow root (tasks.md P85-T10). `Splitter` takes `unitSize`, pixels per unit, for a drag relative to where it was pressed, and its position follows a value set from outside. `ClipboardCopyButton` takes `copy` (the text at click time), `fallback` (an element whose text is selected when the copy fails) and `duration`; a second copy starts the time again (tasks.md P85-T9).
- **Fixed:** a `TextAreaInput` with `autoResize` keeps `rows` as its smallest height and its own width in every browser; CSS `field-sizing: content`, used before, ignored both. A `content-box` field is no longer taller than its text by its padding (tasks.md P87-T16).
- **Changed (accessibility):** a visible label can name the inputs made of several parts. `inputId` (for a `<label for>`) and `labelledBy` name the control inside `Autosuggest`, `Cascader`, `Combobox`, `Editable`, `InputWithMask`, `MentionsInput`, `MultiSelectWithExtras`, `PasswordInputOrTextInputDiv`, `SelectWithExtras`, `TextAreaInputWithCharacterCounter` and `TreeSelect`; `labelledBy` names `WheelPicker`; `aria-labelledby` names the eight groups such as `DateRange` and `TagInputDiv`, with their fields. `label` is then optional, and an empty one renders no `aria-label` (WCAG 2.5.3, 4.1.2; tasks.md P85-T24).
- **Changed (accessibility):** a `<legend>` written inside, or `aria-labelledby`, can name any of the nine fieldset groups (`RadioGroup`, `CheckboxGroup` and the rating and colour groups): `label` is optional, an empty one renders no `aria-label`, and the development warning counts the legend (tasks.md P85-T24).
- **Changed (accessibility):** a visible label can name any of the 37 input components (`EmailInput`, `DateInput`, `Select` and the rest): with a `<label for>`, a wrapping `<label>` or `aria-labelledby`, `label` is optional. An empty `label` no longer renders an empty `aria-label`, and the development warning no longer fires for a field its visible label names (WCAG 2.5.3, 4.1.2; tasks.md P85-T24).
- **Fixed:** a consumer's `ref` on `MultiSelect` no longer stops a form reset from restoring its choices (tasks.md P85-T24).
- **Added:** `measureText` and `textLength`: one count, with its limit, what remains and whether it is over, for a field's validator and its `CharacterCounter`. It counts what a person sees as one character (an emoji with a skin tone is one); `unit: "utf16"` matches a native `maxlength` (tasks.md P85-T31).
- **Added:** `CharacterCounter` takes `threshold` (silent below it, with `data-below-threshold`) and `format` (your words, such as "12 characters left"), as in Svelte. A count that has not changed starts no timer.
- **Fixed (types):** `FocusTarget`, `ModalFocusOptions` and `FieldControlProps` are exported.
- **Fixed:** in `ContextMenu`, Enter or Space on a disabled item (`aria-disabled="true"`) ran its action. It no longer does, and nor does it in `Menu`, `MenuBar` or a tree. `ContextMenu` also skips disabled, hidden and inert items, closes on Tab and goes on from what opened it, finds an item by its first letter, and takes checkbox and radio items (tasks.md P87-T16).
- **Changed (accessibility):** `Field` follows Svelte's contract (tasks.md P86-T3, P86-T10). The error is no longer `role="alert"`: several fields failing at once each interrupted the screen reader; the control names the error, and the `error-summary` announces on submit. **Check that each field's `inputId` is the id of its control**: that is what links the label and the error. **`required` no longer adds an asterisk:** give `requiredText` (and `optionalText`) your own words, read with the label. New: `errorPosition`, `describedBy`, `as="fieldset"` for a group of controls; the classes `field-label`, `field-description` and `field-error`; and `data-invalid` while an error is shown.
- **Fixed (clinical safety):** `TimeoutDialog`: when Escape closes a session warning the app now hears of it (`onChange(false)`; the app's own `onCancel` and `onClose` are still called), so the next warning opens; before, it never showed again. A `close` event that arrives after the next warning has opened is ignored. New: `dismissible` (false refuses Escape). An empty `label` renders no `aria-label` (tasks.md P86-T3, as Svelte).
- **Fixed:** `DropdownMenu`: Enter or Space on a disabled item (`aria-disabled="true"`) no longer runs its action. The arrow keys skip disabled, hidden and nested-submenu items, Tab closes the menu and goes on from the button, and a typed letter moves to the next item that starts with it. **Added:** `menuLabel`, `initialFocus`, `triggerAttributes` and `popupAttributes` (tasks.md P85-T8, P85-T17, P87-T16, as Svelte).
- **Added:** `closeOnBackdrop` on `Dialog` and `Drawer`, off by default: the press and the click must both be outside the box. `AlertDialog` takes `headingLevel`, `dismissible`, `initialFocus` and `returnFocus`, and its parts carry `alert-dialog-content`, `alert-dialog-title` and `alert-dialog-description` (tasks.md P85-T16, P85-T26, as Svelte).
- **Added:** `TagInputDiv` `parse`: one Enter or one paste adds several tags, and only the rejected ones stay in the field (tasks.md P85-T9, P96-T64, as Svelte).
- **Fixed:** a changed value or open prop shows in the same render, never one render late, in `CheckboxInput`, `SwitchButton`, `MultiSelect`, `MultiSelectWithExtras`, `QuantityInputDiv`, `DateField`, `ShowMore`, `Thinking`, `ToolCall`, `ContextualHelp`, `DropdownMenu`, `SplitButton` and `ActionGroup` (tasks.md P96-T60).
- **Fixed:** `Drawer`, `Sheet`, `SlideOutDrawer` and `LightboxDialog` follow a changed `open` prop in the same render, as `Dialog` does, so the key press after opening is the panel's, never the page's behind it (tasks.md P96-T60).
- **Added (clinical safety):** `entryCount` on the seven record lists (`AllergyRecordList`, `MedicationRecordList`, `ProblemRecordList`, `ImmunizationRecordList`, `ProcedureRecordList`, `DeviceRecordList`, `RecordList`) and on `InternationalPatientSummarySection`. Given the number of entries you render, server HTML, a printed summary or a page whose script failed no longer says none are known above an entry: a list shows `conflictLabel` and `data-status="conflict"`, and a section leaves its status line out. Without it, nothing changes (HC-C17, tasks.md P86-T8).
- **Fixed:** `Combobox` keeps the keystroke that opens its list. The opening that typing asks for is now applied with React's `onChange`, in the same render as the new text; before, a controlled field rendered the open list with the old text and lost the first letter typed, or a whole fill (tasks.md P96-T53; browser tests in all three engines).
- **Fixed:** `Dialog` follows a changed `open` prop in the same render and is shown before paint, so an Escape straight after opening is the dialog's, never the page's behind it. `Drawer`, `Sheet`, `SlideOutDrawer` and the other modals share the hook (`useModalDialog`). **Added:** `Dialog` `initialFocus` and `returnFocus` (an element or a function that finds one), and a Safari pointer opener is remembered from the click, as in Svelte (tasks.md P96-T53).
- **Added:** `SearchInput` clears text on Escape in every browser (Firefox does not natively), firing `input` so `onChange` gets `""`, and stops that Escape so a parent dialog stays open; on an empty field Escape passes through. The consumer's `onKeyDown` runs first and can prevent it (tasks.md P96-T53, as Svelte).
- **Added:** `Expander` `trigger` (the button's content), `actions` (controls beside the button, in `.expander-actions`) and `region` (false: no labelled region); the parts carry `expander-trigger` and `expander-content`; collapsing with focus inside returns focus to the trigger, and a changed `expanded` prop is followed (tasks.md P96-T53, as Svelte's P85-T7).
- **Added:** `Field` takes a function child, which receives `{ id, describedBy, invalid }`, and `errorPrefix` (in `field-error-prefix`, inside the error's `field-error` paragraph) (tasks.md P96-T53, as Svelte).
- **Added:** `TagInputDiv` `inputAttributes` for the inner field (its value, onChange and onKeyDown stay the component's), and `TextAreaInput` `autoResize` (CSS `field-sizing: content`, else fitted by script; `data-auto-resize`) (tasks.md P96-T53, as Svelte).
- **Added:** `CheckListItem` `name`, `value` and `description` (after the label, linked with `aria-describedby`); `checked` follows the prop and the user's ticks, reported through `onChange(checked)`, and a form reset restores it. **Breaking:** an `onChange` now gets the boolean, not the event, and no longer goes on the `<li>` (tasks.md P96-T43, as Svelte's P96-T30).
- **Added:** `Button` `disabledFocusable`, a modifier of `disabled`: the button stays focusable with `aria-disabled="true"` instead of the native `disabled`, and a click, Enter, Space or a form's implicit submission does nothing; without `disabled` it changes nothing (tasks.md P96-T35, as Svelte's P85-T15).
- **Fixed:** `DropdownMenu` focuses its trigger when Escape or a chosen item closes the menu with focus inside. In WebKit, which never focuses a clicked button, a pointer opening then Escape left focus on the closed menu (tasks.md P96-T35; browser tests in all three engines).
- **Fixed:** without `showModal()` (jsdom, very old browsers), a modal dialog now makes the page behind it inert and `aria-hidden="true"`: every element beside the path from `<body>` to an open modal, each element's own values given back only after the last such modal closes, in any order. Modals beneath the top one are inert, each keeping its own value (`modal-stack.ts`, used by every modal; tasks.md P96-T31, as Svelte's P96-T22 and P85-T22).

## 0.17.0 — 2026-12-16

- **Added:** `Splitter` drags with a pointer (capture, cancel and lost capture handled, listeners only while dragging), takes `step`, and reports the settled value once per moving key press and once per drag through `onCommit` (tasks.md P85-T9).
- **Added:** `DropdownMenu` opens as the APG menu button does: Enter, Space and ArrowDown on the trigger open it on the checked item or the first, ArrowUp on the last, and a pointer opening focuses the menu itself (tasks.md P85-T8). Its trigger takes custom content, and the trigger and menu carry the `dropdown-menu-trigger` and `dropdown-menu-popup` hooks for anchor positioning.
- **Changed:** a pointer click on a `DropdownMenu` trigger now focuses the menu, not its first item; the arrow keys then move to an item (tasks.md P85-T8).
- **Added:** `Collapsible`'s summary can be markup (a heading, chevron and state badge), and `Expander` takes `focusOnOpen`; closing an `Expander` with focus inside returns focus to its button (tasks.md P85-T7).
- **Fixed:** a collapsed `Expander` no longer points `aria-controls` at a region that is not in the page (tasks.md P85-T7).
- **Added:** `Alert` takes `headingLevel` (1 to 6), rendering its heading as a real heading with class `alert-heading`, and an `actions` slot after the message in `alert-actions`, for a first-load panel that needs a page heading and a warning with a retry button (tasks.md P85-T7).
- **Fixed:** `RadioInput`, `CheckboxInput`, `TextInput`, `Form` and `Table` take their name from a visible `<label for>`, a wrapping `<label>`, a heading (`aria-labelledby`) or a `<caption>`: `label` is optional and an empty one renders no `aria-label`, so it never overrides visible text; `CheckboxInput` no longer warns when a `<label for>` names it (tasks.md P85-T6).
- **Added:** `Alert`, `Notification` and `Toast` take `live={null}`: the role stays and no `aria-live` is rendered, so a modal manager can hide the region (tasks.md P85-T5).
- **Breaking:** `Badge` is a live region only when asked (tasks.md P85-T5). With `live` it renders `role="status"`; without it, a static badge has no role, or `role="img"` when a `label` names it (`aria-label` is not allowed on a plain `<span>`). A badge whose content changes, such as an unread count, needs `live` to stay announced; a list of static tags is no longer one live region per tag.
- **Fixed:** closing a dialog beneath another one leaves focus in the dialog on top (`Dialog`, `AlertDialog`, `Drawer`, `FileDialog`, `LightboxDialog`, `Sheet`, `SlideOutDrawer`, `TimeoutDialog`; tasks.md P85-T20).
- **Added:** `Dialog` takes `dismissible` (default true): when false, Escape and the native cancel request leave it open. `label` is optional when `aria-labelledby` names it; an empty `label` renders no `aria-label`.
- **Breaking (renamed):** `editable-form` is now `inline-edit-form` (`EditableForm` → `InlineEditForm`, class `inline-edit-form`), tasks.md P84-T4. There is no alias: rename the old name in your code.
- **Fixed:** `inline-edit-form` no longer cancels on an Escape that a widget inside it has already handled (`event.defaultPrevented`), such as a combobox closing its list.
- **Added:** `live` and `atomic` on every component with a live region (`alert`, `banner`, `beach-ball`, `file-upload`, `loading`, `medical-banner`, `newsletter-signup`, `notification`, `progress-spinner`, `scroller`, `sonner`, `streaming-text`, `super-banner`, `timer-button`, `toast` and `validation-list`): `live` sets `aria-live` (`"polite"`, `"assertive"` or `"off"`) and `atomic` sets `aria-atomic`. Defaults are unchanged.
- **Added:** `banner` takes `label`, its `aria-label`, so its `role="region"` is a named landmark.
- **Added:** `collection-list-item` takes `wholeItemLink`: with `href`, the heading link carries `data-lily-item-link`, so the themes' "Whole-item link" section makes the whole item its target (tasks.md P83-T1).

## 0.16.0 — 2026-12-10 (behaviour changes; published under `next`)

- **Fixed:** `sortable-list-item` lost keyboard focus for a moment after a move, so a second press of the same key in quick succession was dropped. Focus is now restored before the next key press (tasks.md P77-T1).
- **Fixed:** `timeout-dialog` did not say it was modal: it now carries `aria-modal="true"` (tasks.md P50-T31).
- **Fixed:** `currency-input`'s `min` and `max` constrained nothing. An amount beyond one now sets `data-amount-out-of-range`, and with the new `minError` / `maxError` the form does not submit; the value is kept, never clamped (tasks.md P65-T18).
- New: nest navigation, `nest-nav`, `nest-list`, `nest-list-item`, `nest-button` and `nest-back-button`: one level of a hierarchy shown at a time, with a way back and focus following the level (experimental; tasks.md Phase 66).
- **Fixed:** a disabled `quantity-input-div` with one unit still submitted `{name}-unit`: the hidden field was not disabled (tasks.md P65-T7).
- **Fixed:** `currency-input` kept the typed text when the parent set the value back to what it was before the edit (10, type 20, then an undo or reset to 10 left 20 on screen). Any change of the value is now followed (tasks.md P65-T5).
- **Fixed:** `currency-input` with a `locale` removed a grouping separator wherever it was, so "12,50" in en-GB (or "12.50" in de-DE) was read as 1250. It is now refused (`not-a-number`); grouping is read only where the locale puts it (tasks.md P65-T1).
- **Behaviour change:** a value set from outside is now written with the locale's decimal mark and digits ("12,5" in de-DE), not as `String(value)`, which appending a digit turned into another amount.
- **Fixed:** the locale's own digits (Arabic, Persian, Bengali, Thai and others) and direction marks are read.

## 0.15.0 — 2026-12-01 (behaviour changes; published under `next`)

- **Behaviour change:** `currency-input` takes an optional `locale` and reads the typed text with that locale's separators ("12,50" in fr-FR is 12.5, "1 234,5" is 1234.5), refusing decimals the currency does not have (JPY). Text that cannot be read now stays on screen as typed, gives no value and sets `data-amount-invalid` ("not-a-number" or "decimals"), where it used to be emptied (tasks.md P54-T2). The reading is `readCurrencyText` in the new `amount-text` module.
- **Fixed:** `TabBar`'s arrow keys swap in right-to-left, move on Up and Down when `aria-orientation` is vertical, and pass over a disabled tab; the keys come from the shared `attachTabs` (tasks.md P50-T25).
- **Fixed:** `government-banner` opens and closes itself, as in the other catalogs (P54-T1).
- **Fixed:** the IPS section steps aside above a record list in conflict, so it never prints none known above an entry (P50-T29).
- A bundle that imports one component holds only that component (P50-T19).

## 0.14.0 — 2026-11-25 (behaviour changes; published under `next`)

- **Behaviour change:** a record list never says none are known beside an entry (HC-C17; it did since 0.9.0): the entry stays, and `conflictLabel`, your words for the conflict, replaces the status words as the item and the name; without it the status words go. `data-status` is then `conflict`. A refuted entry, or one entered in error, does not count.
- **Fixed:** `decision-support-card` never submits the reason chosen for another alert (HC-C15; it did since 0.9.0); `cardId` names the alert.
- **Fixed:** a label with no letter or number is not words, so a blank `statusLabel` no longer shows a result without its warning (HC-C14; it did since 0.9.0).
- **Fixed:** `formatPartialDate` keeps the Gregorian calendar, and names the era, for a year or a month that falls in two of the locale's (HC-F9; it did not since 0.11.0).
- **Behaviour change:** `observation-view` shows only the words of an `entered-in-error` result; `showWithdrawn`, for an authorised history view, adds its former value struck through. A result that is not final and has no `statusLabel` shows no value. A withheld or withdrawn result renders no flag, range, meter or `data-interpretation`. `registered` and `unknown` are new.
- **Type change:** `statusLabel` is required for any `status` but `final`. `ObservationViewProps` is now a type, so an `interface` can no longer extend it; intersect it instead.
- **Behaviour change:** `ageParts` refuses a year, a year and month, a time with no offset, an offset beyond 14:00 and an impossible date, and gives whole days or longer for a date with no time. A value finer than 20 decimal places is refused, not shown as 0. `formatProportion` adds no digits to a percent. No formatter error holds the value it was given.
- **Added:** `precision` on the quantity and range formatters, for a result's recorded precision; durations accept `,` as the decimal sign.
- **Behaviour change:** invalid input throws instead of being clamped or defaulted: an empty section key, id or id prefix, or a missing required heading, in `international-patient-summary` (`IpsSectionsError`); a malformed `end` or `maxWidth` in `middle-truncation` (`TruncateMiddleError`); an index, centre or page size out of range in `wheel-picker` (`WheelPickerError`).
- The licence expression offers CC-BY-SA-4.0 where it offered CC-BY-NC-SA-4.0.

## 0.13.1 — 2026-11-22

- `meterScale` throws a `MeterScaleError` (a `RangeError` with a `reason`) for a non-finite value or range end, a reversed range, a bound not above zero and two different units, instead of returning `undefined`; `undefined` stays for no value or no range. `meterScale`, `MeterScaleError` and `formatRange` are exported from the package root.

## 0.13.0 — 2026-11-22

- `international-patient-summary-section` takes `level` (rendered as `data-level`) and optional `meta` and `warning` slots between the heading and status and the entries, and `statusPlacement` (`"list"` leaves the status words to the record list inside); nothing renders for a slot left out.
- `Details` opens a closed disclosure for print and restores it afterwards (`printOpen`, default true), and the clinical-format module gains `meterScale`; `dev-warning` accepts `globalThis.lilyWarnings = { ComponentName: false }`.

## 0.12.0 — 2026-11-21

- **Added:** `wholeCardLink` on `card`: with `href`, the heading link carries `data-lily-card-link`, so the themes' shared "Whole-card link"
  section makes the whole card its target and draws its focus ring round the card.
- **Added:** `statistic` takes a `change` (with `trend`: up, down or flat, as `data-trend`) and an "as of" time
  (`asOf` with `asOfLabel`, rendered as a `<time>`); it draws no arrow, and every word is yours.
- **Added:** `observation-view` takes `meterValue`, `meterMin` and `meterMax` (with optional `meterLow`, `meterHigh` and
  `meterOptimum`) and draws an `aria-hidden` native `<meter>`; the value, range and flag stay the text.
- **Fixed:** `tool-bar` uses the shared toolbar keys.
- Other changes in this range, including the 2026-11-20 backlog batch, are recorded in the root
  [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).

## 0.11.0 — 2026-11-18 (breaking)

- **Breaking:** the 164 national personal identifier components (an `-input` and a `-view` for each of 82 identifier
  types) move to their own package, `@lilydesignsystem/react-headless-identifiers`. They are removed, not re-exported; this package now has the 473 other
  catalog components.
- **Migration:** install `@lilydesignsystem/react-headless-identifiers` and import the identifier components from it; their props, class hooks and behaviour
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
- Added: the `ips-sections` module (`IPS_SECTIONS`, `ipsContents`, `ipsMissingRequired`, …) beside `clinical-format`.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.9.0 — 2026-11-14

- Added: the record lists, one per section of a patient's record, sharing one never-blank status contract (`known`, `none-known`, `not-recorded`, `unavailable`, `omitted`): `record-list`, `allergy-record-list`, `medication-record-list`, `problem-record-list`, `immunization-record-list`, `procedure-record-list` and `device-record-list`, each with its `-item`.
- Added: the healthcare display components `observation-view`, `medication-view`, `decision-support-card`, `early-warning-score-view`, `age-view`, `body-map` and `numeric-rating-scale-picker`, and the `clinical-format` module (`formatQuantity` with FHIR's comparator, `ageParts`, `toIsoDuration`) where the library is TypeScript.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.8.0 — 2026-11-06

- Fixed: `horizontal-scroller` End in right-to-left now goes to the far edge, not the start.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.7.0 — 2026-11-05 (breaking)

- Breaking: `tag-input` is `tag-input-div` (`TagInputDiv`), rooted on a `<div role="group">`, with one shape in every catalog. The class `.tag-input` is `.tag-input-div`, and the field is `.tag-input-div-field`.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.6.1 — 2026-11-03

- Fixed: the published barrel now exports every component in the catalog (recent components were missing). Dependencies updated within range.

## 0.6.0 — 2026-10-23 (three components)

- New: `HeatmapChartWithYearOfDays`, `MiddleTruncation`, `WheelPicker`.
- `HeatmapChartWithYearOfDays`: a `HeatmapChart` for one year of days (required `year` and `weekStart`, reflected as `data-year` and `data-week-start`; a week-column by weekday-row layout contract).
- `MiddleTruncation`: a string shortened in the middle to fit its width, keeping the start and the end; the shortened text is `aria-hidden` and the full text stays in the accessibility tree; `ellipsis` is required and has no default.
- `WheelPicker`: a vertical single-select listbox where the selection follows the cursor (arrows, Home/End, Page keys, type-ahead, optional loop).
- Contract fix: `Slider`'s documented root is `<input type="range">` (the docs said `<div>`); `aria-valuetext` documented. `Button` documents the pending-action pattern (`aria-busy`, `aria-disabled`, never `disabled`).
- The 57 reference themes style the new components. See the repository CHANGELOG (2026-10-23).

## 0.5.1 — 2026-10-18 (Editable accessible name)

- `Editable`: the display-mode button is named "value, label" (the label alone when the value is empty) so its visible text is part of its accessible name (WCAG 2.5.3).

## 0.5.0 — 2026-10-14 (scrollspy, link counts)

- `ContentsNav` gains scrollspy (`spy`): the link of the section in view gets `aria-current` and `data-active`. Props `spy`, `offset`, `root`, `current`, `onActiveChange`.
- `ContentsLink` gains `count` and `countLabel`: a visible, localised count inside the link, with `data-count` (and `data-complete` at 0).

## Unreleased — 2026-10-11 (labels and contracts)

`PinInputDiv` takes `digitLabel` and no longer names its boxes in English; `FiveStarRatingPicker` takes `starLabel`; `FiveFaceRatingPicker` / `FiveFaceRatingView` default their labels to the numbers. `Tag` is not a live region unless `live` is set. See the repository CHANGELOG (2026-10-11).

## Unreleased — 2026-10-11

Fixed: `FiveStarRatingPicker`, `FiveFaceRatingPicker`, `NetPromoterScorePicker` and `PinInputDiv` restore their initial value when their `<form>` is reset (one tick after `reset`, unless it is
cancelled); before, a reset changed the inputs without telling the component, so its value disagreed with what the
form showed or submitted. The restored value is reported through `onChange`. `PinInputDiv` also now shows its initial `value`, which it used to ignore.

## 0.4.0 — 2026-10-06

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

## 0.3.0 — 2026-10-05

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

## 0.2.0 — 2026-09-21

**`Listbox` and `IconButton` extended, additively, to support the
`react-helpers` catalog's icon-button-triggered pickers depending on
them instead of hand-rolling equivalent markup/keyboard logic** —
porting the same change already made to `@lilydesignsystem/svelte-headless`.
Both components had zero real consumers elsewhere in this
491-component catalog (confirmed by search before changing either;
`Listbox` had two doc-comment _mentions_ as an example, no actual
imports) — full suite (2679 tests) still green.

- `IconButton` gains `baseClass` (default `"icon-button"`, unchanged)
  and a forwarded ref (`React.forwardRef`) exposing the rendered
  `<button>`. Its props interface now extends
  `React.ButtonHTMLAttributes<HTMLButtonElement>` instead of a
  `[key: string]: unknown` catch-all — restProps (`aria-haspopup`,
  `aria-expanded`, `aria-controls`, `onKeyDown`, etc.) keep real types,
  and `forwardRef`'s `Omit<P, "ref">` machinery no longer collapses
  named properties on an indexed type during `.d.ts` generation (a
  real build break this refactor hit and fixed, not a style choice).
- `Listbox` gains an opt-in `navigation="active-descendant"` mode
  (default remains `"roving-focus"`, byte-for-byte unchanged
  behaviour): the root holds real focus and tracks a virtual cursor
  (`aria-activedescendant`, a controlled/uncontrolled `activeIndex` +
  `onActiveIndexChange`, mirroring Svelte's bindable `activeIndex`)
  rather than moving DOM focus between options, plus `clamp` (vs.
  wrap), `typeahead`, `pageSize` paging, `onActivate`/`onEscape`/
  `onTabOut` callbacks, `baseClass`, `as` (root tag, default `"div"`),
  and a forwarded ref. Same props interface fix as `IconButton`
  (extends `React.HTMLAttributes<HTMLElement>`, no index signature).

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-react-headless` → `@lilydesignsystem/react-headless`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-react-headless`'s last published version (`0.1.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.3.1 — 2026-08-26

Metadata-only patch; no code change. Ships the corrected package
metadata to the registry:

- `license` is the project SPDX menu (`MIT OR Apache-2.0 OR
GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause`), replacing the
  single-license field that contradicted the repository's LICENSE.md.
- `repository`, `homepage`, and `bugs` point at the LilyDesignSystem
  organisation and the documentation site.
  The previous URLs pointed at `github.com/lily/…`, an unrelated
  account — the repository link on the npm page led to a stranger's 404.
- `description` says "Targets WCAG 2.2 AAA." — the previous
  "WCAG 2.2 AAA compliant" claimed a conformance no audit supports.
- `author` names the maintainer rather than a bare email address.

Also as of this release, 0.2.0 is marked deprecated on npm (it
declared a `main` that was never built; see 0.3.0's notes).

## 0.3.0 — 2026-08-23

### Fixed

- **The package had no entry point.** `package.json` declared
  `"main": "index.js"` and no such file was ever built or shipped, so
  every `import … from "@lilydesignsystem/react-headless"` failed at
  resolution. 0.2.0 is broken on npm for this reason. The package now
  builds a real `dist/` with tsup and points `main`/`types`/
  `exports` at it.

### Added

- A generated barrel (`index.ts`, written by `build.mjs`) exporting all
  491 components in the catalog. It is generated rather than
  hand-maintained because the catalog grows, and a hand-written list
  silently omits new components.
- `build.mjs` — generates the barrel, builds `dist/`, and fails loudly if
  the bundle comes out empty.
- A `files` allowlist.

### Changed

- **Tarball contents.** Previously the package shipped its entire working
  tree — sources, tests, Storybook stories, docs and config. It now ships
  only `dist/` plus the docs.
- `peerDependencies` now declares the framework it needs.
- The description said "236 components"; the catalog has 491.

### Also fixed (surfaced by building declarations for the first time)

Nine type errors that no build had ever exercised:

- Eight components destructured `children` and/or `label` without
  declaring either on their props interface, so both resolved through the
  `[key: string]: unknown` index signature: `ContentsList`, `ContentsNav`,
  `EmojiCharacterPicker`, `Figure`, `FileManager`, `QrCodeImage`,
  `Sonner`, `Sparkline`. The runtime behaviour was already correct — the
  types simply did not describe it, and `aria-label={label}` typed as
  `unknown` blocked declaration emit.
- `TreeList` held its root ref as `useRef<HTMLElement>` while attaching it
  to an `<ol>`, which wants `Ref<HTMLOListElement>`.

All 2665 tests pass.
