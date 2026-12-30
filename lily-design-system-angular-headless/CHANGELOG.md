# Changelog — @lilydesignsystem/angular-headless

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the package follows [Semantic Versioning](https://semver.org/).
The canonical monorepo history is in the root
[CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).

## Unreleased

- **Added:** sorting on the five table header cells: `aria-sort`, `data-sort-order` and a sort button.

- **Fixed:** `progress-circle` drew as empty at every value in the reference themes. It now sets `--progress` (0–100, how far through its range), which they draw; a `style` you pass is kept (in Angular, on the host element).

- **Fixed:** a themed `dial` looked the same at every value. It now sets `--dial-value` (0–100, its position within the range), which the reference themes draw; a `style` you pass is kept (in Angular, on the host element).

## 0.23.1 — 2026-12-29

- The code is unchanged from 0.23.0. Released straight to npm `latest`.

## 0.23.0 — 2026-12-28

- **Fixed:** `SectionLink` links to `#top`, not `#`, when no `href` is given, as the other catalogs do (tasks.md P96-T76).
- **Fixed:** a `SortableListItem` moved up and pressed again at once no longer loses the key in Firefox, which lays the moved row out late (tasks.md P77-T1).
- **Added:** `name` and `form` on `PinInputDiv` and `Editable`. A form now submits the code, or the value shown, and a reset restores it; before, what was typed was left out (tasks.md P103-T8).

## 0.22.0 — 2026-12-27

- **Fixed** nested navigation now skips unavailable controls, returns focus to the current opener after a render and keeps its path when a listener edits the reported values.
- **Added:** `name` and `form` on `InputWithMask`, `MentionsInput`, `PasswordInputOrTextInputDiv`, `TextAreaInputWithCharacterCounter` and `TextInputWithSearch`. They go on the inner control, so a form now submits what was typed; before, `name` landed on the wrapper and the value was left out (tasks.md P96-T58).

## 0.21.0 — 2026-12-27

- **Fixed:** Field descriptions and error state reach the control. Scroller video previews accept localized descriptions and respect the requested preload setting, including `none`. The default remains `auto`.
- **Fixed:** `lily-video-player` gives projected `[controls]` and `[caption]` content the classes `video-player-controls` and `video-player-caption` (tasks.md P96-T76).
- **Fixed:** in `Autosuggest`, `Cascader`, `Combobox`, `Editable`, `InputWithMask`, `MentionsInput`,
  `MultiSelectWithExtras`, `PasswordInputOrTextInputDiv`, `SelectWithExtras`, `TextAreaInputWithCharacterCounter` and
  `TreeSelect`, an `aria-describedby`, `aria-invalid` or `aria-errormessage` you set stayed on the host element, where a
  screen reader does not read it. They are now inputs that go to the control that takes focus, as `aria-label` does.
- **Fixed:** without `showModal()`, a modal inside a shadow root now makes the page around it inert, which it did not.
  A modal nested in another also stays usable when it opened before the one holding it (tasks.md P96-T54).
- **Fixed:** `ContextMenu` lost focus to the page in Firefox after a right-click: the menu is shown again after that
  click's release, and then had nothing to give focus back to on Escape, a chosen item or Tab. With every item disabled, the
  menu itself now takes focus (tasks.md P85-T17).
- **Fixed:** `MenuGroup` shows its label as `menu-group-heading`, hidden from assistive technology, as in Svelte; the group had a name nobody could see. Content marked `meta` or `warning` in `InternationalPatientSummarySection` gets the classes the themes style (tasks.md P96-T76).
- **Added:** `Expander` takes `<ng-template #trigger>` (the button's content in place of the label), `<ng-template #actions>` (controls beside the button, never inside it, in `.expander-actions`) and `region` (off when the content names itself), as in Svelte and React (tasks.md P96-T75).
- **Fixed:** `Expander` renders its stable sub-classes, `expander-trigger` on the button and `expander-content` on the content, so a theme's rules reach them (tasks.md P96-T75).
- **Fixed:** `SearchInput`: Escape now clears text that is there in every browser, and stops there so a dialog or popup around the field stays open; on an empty field it passes through. In WebKit the first Escape closed a modal dialog and kept the text (tasks.md P96-T60).
- **Fixed (accessibility):** in Safari, which does not focus a button it is clicked on, closing a dialog or drawer opened by a click gave focus to nothing. In an app with zone.js it now goes back to the button; a zoneless app renders after the click is over, so pass `returnFocus` there (WCAG 2.4.3; tasks.md P85-T38).
- **Added:** `InsetText` takes `role`: another role replaces `note`, and `[role]="null"` removes it where the text is not a note (tasks.md P85-T26).
- **Fixed:** `CurrencyInput`: a new `locale` left the text as it was, so "12,50" typed in French was read as 1250 at the next edit in English. A readable amount is now written for the new locale; text that cannot be read stays (tasks.md P98-T16).

## 0.20.0 — 2026-12-24

- **Fixed (accessibility):** `NavigationMenu` in overflow mode: when the row widens and the focused More button goes, the first link it held takes focus. Focus was lost to the page (WCAG 2.4.3; tasks.md P98-T9).
- **Added:** `TagInputDiv` takes `parse`, which splits text into tags for Enter and paste and keeps only the rejected ones in the field, and `inputAttributes`, more attributes for the field (tasks.md P85-T9).
- **Added:** `Tooltip` takes `trigger`, the element itself, for one with no id, in a portal or a shadow root (tasks.md P85-T10). `Splitter` takes `unitSize`, pixels per unit, for a drag relative to where it was pressed, and its position follows a value set from outside. `ClipboardCopyButton` takes `copy` (the text at click time), `fallback` (an element whose text is selected when the copy fails) and `duration`; a second copy starts the time again (tasks.md P85-T9).
- **Added:** `DropdownMenu` takes `menuLabel`, `initialFocus`, `triggerAttributes` and `popupAttributes`: a menu name apart from the button's, opening on the first item though a later choice is checked, and more attributes for the trigger and the popup. An ArrowDown opening passes the trigger as the popover's source, so CSS anchor positioning places it under the button (tasks.md P85-T8, P87-T16).
- **Added:** `TextAreaInput` takes `autoResize`, off by default: the field grows and shrinks with its text, never below `rows` (tasks.md P87-T16).
- **Added:** `Dialog` and `AlertDialog` take `initialFocus` and `returnFocus`, for where focus goes on opening and on closing: an element, or a function that finds one. `Dialog` and `Drawer` take `closeOnBackdrop`, off by default: a click on the backdrop closes them, and a text selection dragged out does not. `AlertDialog` takes `headingLevel`, which makes its title a heading, and `dismissible` (`false`), for a decision that needs one of its buttons; its parts have the classes `alert-dialog-content`, `alert-dialog-title` and `alert-dialog-description` (tasks.md P85-T16).
- **Fixed (accessibility):** `aria-label` written on a component's tag names the element inside, in all 124 components that take `aria-labelledby`, and `aria-describedby` and `aria-invalid` reach the field in the single inputs and the fieldset groups. They used to stay on the host element, where a screen reader does not connect them with the field; the missing-name warning even counted that `aria-label` as a name. `label` still wins over `aria-label` (WCAG 1.3.1, 4.1.2; tasks.md P85-T37).
- **Changed (accessibility):** a visible label can name the inputs made of several parts. `inputId` (for a `<label for>`) and `labelledBy` name the control inside `Autosuggest`, `Cascader`, `Combobox`, `Editable`, `InputWithMask`, `MentionsInput`, `MultiSelectWithExtras`, `PasswordInputOrTextInputDiv`, `SelectWithExtras`, `TextAreaInputWithCharacterCounter` and `TreeSelect`; `labelledBy` names `WheelPicker`; `aria-labelledby` names the eight groups such as `DateRange` and `TagInputDiv`, with their fields. `label` is then optional, and an empty one renders no `aria-label` (WCAG 2.5.3, 4.1.2; tasks.md P85-T24).
- **Fixed (accessibility):** `aria-labelledby` now names the element inside in the other 70 components that counted it as a name, such as `Menu`, `TabBar`, `Dialog`, `DateField` and `WheelPicker`. It stayed on the wrapper element, named nothing, and silenced the missing-name warning. `label` is optional on `DateTimeNowInput`, `MultiSelectWithExtras` and `WheelPicker` (WCAG 4.1.2; tasks.md P85-T37).
- **Changed (accessibility):** a `<legend>` written inside, or `aria-labelledby`, can name any of the nine fieldset groups (`RadioGroup`, `CheckboxGroup` and the rating and colour groups): `label` is optional, an empty one renders no `aria-label`, and the development warning counts the legend (tasks.md P85-T24).
- **Fixed (accessibility):** `aria-labelledby` on an input or a fieldset group now goes on the field or `<fieldset>` inside. It stayed on the wrapper element, where it named nothing, and it silenced the missing-name warning (WCAG 4.1.2; tasks.md P85-T37).
- **Changed (accessibility):** a visible label can name any of the 37 input components (`EmailInput`, `DateInput`, `Select` and the rest): with a `<label for>`, a wrapping `<label>` or `aria-labelledby`, `label` is optional. An empty `label` no longer renders an empty `aria-label`, and the development warning no longer fires for a field its visible label names (WCAG 2.5.3, 4.1.2; tasks.md P85-T24).
- **Fixed (accessibility):** `Select`, `MultiSelect`, `TextAreaInput` and `ThemeSelect` take `id` and put it on the field, as the other inputs do. It stayed on the wrapper element, so a `<label for>` did not name the field (WCAG 1.3.1, 4.1.2; tasks.md P85-T24).
- **Added:** `measureText` and `textLength`: one count, with its limit, what remains and whether it is over, for a field's validator and its `CharacterCounter`. It counts what a person sees as one character (an emoji with a skin tone is one); `unit: "utf16"` matches a native `maxlength` (tasks.md P85-T31).
- **Added:** `CharacterCounter` takes `threshold` (silent below it, with `data-below-threshold`) and `format` (your words, such as "12 characters left"), as in Svelte. A count that has not changed starts no timer.
- **Fixed:** in `DropdownMenu` and `ContextMenu`, Enter or Space on a disabled item (`aria-disabled="true"`) ran its action. It no longer does, and nor does it in `Menu`, `MenuBar` or a tree. The arrow keys skip disabled, hidden and inert items, Tab closes the menu and goes on from what opened it, and a letter moves to the next item that starts with it (tasks.md P87-T16, as Svelte).
- **Fixed:** closing two modals at once, as when "Discard changes" closes a confirmation and the form beneath it, gives focus back to the button that opened the form. Focus was lost to the page (WCAG 2.4.3; tasks.md P85-T34).
- **Changed (accessibility):** `Field` follows Svelte's contract (tasks.md P86-T3, P86-T10). The error is no longer `role="alert"`: several fields failing at once each interrupted the screen reader; the control names the error, and the `error-summary` announces on submit. **Check that each field's `inputId` is the id of its control**: that is what links the label and the error. **`required` no longer adds an asterisk:** give `requiredText` (and `optionalText`) your own words, read with the label. New: `errorPrefix`, `errorPosition`, `describedBy`, `as="fieldset"` for a group of controls; the classes `field-label`, `field-description` and `field-error`; and `data-invalid` while an error is shown.
- **Added:** `TimeoutDialog` `dismissible` (false refuses Escape, so the session is extended or ended with one of its buttons); an open popup inside takes the first Escape (tasks.md P86-T3, as Svelte).
- **Added (clinical safety):** `entryCount` on the seven record lists (`AllergyRecordList`, `MedicationRecordList`, `ProblemRecordList`, `ImmunizationRecordList`, `ProcedureRecordList`, `DeviceRecordList`, `RecordList`) and on `InternationalPatientSummarySection`. Given the number of entries you render, server HTML, a printed summary or a page whose script failed no longer says none are known above an entry: a list shows `conflictLabel` and `data-status="conflict"`, and a section leaves its status line out. Without it, nothing changes (HC-C17, tasks.md P86-T8).
- **Added:** `CheckListItem` two-way `[(checked)]`, `name`, `value` and `description` (after the label, linked with `aria-describedby`) (tasks.md P96-T43, as Svelte's P96-T30).
- **Added:** `Button` `disabledFocusable`, a modifier of `disabled`: the button stays focusable with `aria-disabled="true"` instead of the native `disabled`, and a click, Enter, Space or a form's implicit submission does nothing; without `disabled` it changes nothing (tasks.md P96-T35, as Svelte's P85-T15).
- **Fixed:** `DropdownMenu` focuses its trigger when Escape or a chosen item closes the menu with focus inside. In WebKit, which never focuses a clicked button, a pointer opening then Escape left focus on the closed menu (tasks.md P96-T35).
- **Fixed:** without `showModal()` (jsdom, very old browsers), a modal dialog now makes the page behind it inert and `aria-hidden="true"`: every element beside the path from `<body>` to an open modal, each element's own values given back only after the last such modal closes, in any order. Modals beneath the top one are inert, each keeping its own value (`modal-stack.ts`, used by the `ModalDialog` directive; tasks.md P96-T31, as Svelte's P96-T22 and P85-T22).

## 0.19.0 — 2026-12-16

- **Added:** `Splitter` drags with a pointer (capture, cancel and lost capture handled, listeners only while dragging), takes `step`, and reports the settled value once per moving key press and once per drag through the `commit` event (tasks.md P85-T9).
- **Added:** `DropdownMenu` opens as the APG menu button does: Enter, Space and ArrowDown on the trigger open it on the checked item or the first, ArrowUp on the last, and a pointer opening focuses the menu itself (tasks.md P85-T8). Its trigger takes custom content, and the trigger and menu carry the `dropdown-menu-trigger` and `dropdown-menu-popup` hooks for anchor positioning.
- **Changed:** a pointer click on a `DropdownMenu` trigger now focuses the menu, not its first item; the arrow keys then move to an item (tasks.md P85-T8).
- **Added:** `Collapsible`'s summary can be markup (a heading, chevron and state badge), and `Expander` takes `focusOnOpen`; closing an `Expander` with focus inside returns focus to its button (tasks.md P85-T7).
- **Fixed:** a collapsed `Expander` no longer points `aria-controls` at a region that is not in the page (tasks.md P85-T7).
- **Added:** `Alert` takes `headingLevel` (1 to 6), rendering its heading as a real heading with class `alert-heading`, and an `actions` slot after the message in `alert-actions`, for a first-load panel that needs a page heading and a warning with a retry button (tasks.md P85-T7).
- **Fixed:** `RadioInput`, `CheckboxInput`, `TextInput`, `Form` and `Table` take their name from a visible `<label for>`, a wrapping `<label>`, a heading (`aria-labelledby`) or a `<caption>`: `label` is optional and an empty one renders no `aria-label`, so it never overrides visible text; `CheckboxInput` no longer warns when a `<label for>` names it (tasks.md P85-T6).
- **Added:** `Alert`, `Notification` and `Toast` take `live={null}`: the role stays and no `aria-live` is rendered, so a modal manager can hide the region (tasks.md P85-T5).
- **Breaking:** `Badge` is a live region only when asked (tasks.md P85-T5). With `live` it renders `role="status"`; without it, a static badge has no role, or `role="img"` when a `label` names it (`aria-label` is not allowed on a plain `<span>`). A badge whose content changes, such as an unread count, needs `live` to stay announced; a list of static tags is no longer one live region per tag.
- **Fixed:** closing a dialog beneath another one leaves focus in the dialog on top; a late `close` event arriving after a dialog was opened again no longer closes it (`Dialog` and the six other modal overlays; tasks.md P85-T20).
- **Breaking (renamed):** `editable-form` is now `inline-edit-form` (`EditableForm` → `InlineEditForm`, class `inline-edit-form`), tasks.md P84-T4. There is no alias: rename the old name in your code.
- **Fixed:** `inline-edit-form` no longer cancels on an Escape that a widget inside it has already handled (`event.defaultPrevented`), such as a combobox closing its list.
- **Added:** `live` and `atomic` inputs on every component with a live region (`alert`, `banner`, `beach-ball`, `file-upload`, `loading`, `medical-banner`, `newsletter-signup`, `notification`, `progress-spinner`, `scroller`, `sonner`, `streaming-text`, `super-banner`, `timer-button`, `toast` and `validation-list`): `live` sets `aria-live` (`"polite"`, `"assertive"` or `"off"`) and `atomic` sets `aria-atomic`. Defaults are unchanged.
- **Added:** `collection-list-item` takes `wholeItemLink`: with `href`, the title link carries `data-lily-item-link`, so the themes' "Whole-item link" section makes the whole item its target (tasks.md P83-T1).

## 0.18.0 — 2026-12-10 (new components and fixes; published under `next`)

- **Fixed:** `sortable-list-item` lost keyboard focus for a moment after a move, so a second press of the same key in quick succession was dropped. Focus is now restored before the next key press (tasks.md P77-T1).
- **Fixed:** an app could not tell that Escape had closed `timeout-dialog`, so it believed the warning was still showing and could not show it again. `open` now reports it through `openChange` (`[(open)]` works) (tasks.md P50-T31).
- **Fixed:** `timeout-dialog` did not say it was modal: it now carries `aria-modal="true"` (tasks.md P50-T31).
- **Fixed:** `currency-input`'s `min` and `max` constrained nothing. An amount beyond one now sets `data-amount-out-of-range`, and with the new `minError` / `maxError` the form does not submit; the value is kept, never clamped (tasks.md P65-T18).
- New: nest navigation, `nest-nav`, `nest-list`, `nest-list-item`, `nest-button` and `nest-back-button`: one level of a hierarchy shown at a time, with a way back and focus following the level (experimental; tasks.md Phase 66).
- **Fixed:** a disabled `quantity-input-div` with one unit still submitted `{name}-unit`: the hidden field was not disabled (tasks.md P65-T7).
- **Fixed:** `currency-input` with a `locale` removed a grouping separator wherever it was, so "12,50" in en-GB (or "12.50" in de-DE) was read as 1250. It is now refused (`not-a-number`); grouping is read only where the locale puts it (tasks.md P65-T1).
- **Fixed:** the locale's own digits (Arabic, Persian, Bengali, Thai and others) and direction marks are read.

## 0.17.0 — 2026-12-01 (behaviour changes; published under `next`)

- **Behaviour change:** `currency-input` takes an optional `locale` and reads the typed text with that locale's separators ("12,50" in fr-FR is 12.5, "1 234,5" is 1234.5), refusing decimals the currency does not have (JPY). Text that cannot be read now stays on screen as typed, gives no `amount` and sets `data-amount-invalid` ("not-a-number" or "decimals"), where it used to be emptied (tasks.md P54-T2). The reading is `readCurrencyText` in the new `amount-text` module.
- **Added:** `CurrencyInput`'s bindable `amount`, the text read as a number; `value` stays the text.
- **Fixed:** `TabBar`'s arrow keys swap in right-to-left, move on Up and Down when `aria-orientation` is vertical, and pass over a disabled tab; the keys come from the shared `attachTabs` (tasks.md P50-T25).
- **Added:** `TabBar`'s `orientation` input, rendered as `aria-orientation`.
- **Fixed:** the IPS section steps aside above a record list in conflict, so it never prints none known above an entry (P50-T29).

## 0.16.0 — 2026-11-25 (behaviour changes; published under `next`)

- **Behaviour change:** a record list never says none are known beside an entry (HC-C17; it did since 0.10.0): the entry stays, and `conflictLabel`, your words for the conflict, replaces the status words as the item and the name; without it the status words go. `data-status` is then `conflict`. A refuted entry, or one entered in error, does not count.
- **Fixed:** `decision-support-card` never submits the reason chosen for another alert (HC-C15; it did since 0.10.0); `cardId` names the alert.
- **Fixed:** a label with no letter or number is not words, so a blank `statusLabel` no longer shows a result without its warning (HC-C14; it did since 0.10.0).
- **Fixed:** `formatPartialDate` keeps the Gregorian calendar, and names the era, for a year or a month that falls in two of the locale's (HC-F9; it did not since 0.12.0).
- **Behaviour change:** `observation-view` shows only the words of an `entered-in-error` result; `showWithdrawn`, for an authorised history view, adds its former value struck through. A result that is not final and has no `statusLabel` shows no value. A withheld or withdrawn result renders no flag, range, meter or `data-interpretation`. `registered` and `unknown` are new.
- **Behaviour change:** `ageParts` refuses a year, a year and month, a time with no offset, an offset beyond 14:00 and an impossible date, and gives whole days or longer for a date with no time. A value finer than 20 decimal places is refused, not shown as 0. `formatProportion` adds no digits to a percent. No formatter error holds the value it was given.
- **Added:** `precision` on the quantity and range formatters, for a result's recorded precision; durations accept `,` as the decimal sign.
- **Behaviour change:** invalid input throws instead of being clamped or defaulted: an empty section key, id or id prefix, or a missing required heading, in `international-patient-summary` (`IpsSectionsError`); a malformed `end` or `maxWidth` in `middle-truncation` (`TruncateMiddleError`); an index, centre or page size out of range in `wheel-picker` (`WheelPickerError`).
- The licence expression offers CC-BY-SA-4.0 where it offered CC-BY-NC-SA-4.0.

## 0.15.1 — 2026-11-22

- `meterScale` throws a `MeterScaleError` (a `RangeError` with a `reason`) for a non-finite value or range end, a reversed range, a bound not above zero and two different units, instead of returning `undefined`; `undefined` stays for no value or no range. `meterScale`, `MeterScaleError` and `formatRange` are exported from the package root.

## 0.15.0 — 2026-11-22

- `international-patient-summary-section` takes `level` (rendered as `data-level`) and optional `meta` and `warning` slots between the heading and status and the entries, and `statusPlacement` (`"list"` leaves the status words to the record list inside); nothing renders for a slot left out.
- `Details` opens a closed disclosure for print and restores it afterwards (`printOpen`, default true), and the clinical-format module gains `meterScale`; `dev-warning` accepts `globalThis.lilyWarnings = { ComponentName: false }`.

## 0.14.0 — 2026-11-21

- **Added:** `wholeCardLink` on `card`: with `href`, the heading link carries `data-lily-card-link`, so the themes' shared "Whole-card link"
  section makes the whole card its target and draws its focus ring round the card.
- **Added:** `statistic` takes a `change` (with `trend`: up, down or flat, as `data-trend`) and an "as of" time
  (`asOf` with `asOfLabel`, rendered as a `<time>`); it draws no arrow, and every word is yours.
- **Added:** `observation-view` takes `meterValue`, `meterMin` and `meterMax` (with optional `meterLow`, `meterHigh` and
  `meterOptimum`) and draws an `aria-hidden` native `<meter>`; the value, range and flag stay the text.
- **Fixed:** `tool-bar` uses the shared toolbar keys.
- Other changes in this range, including the 2026-11-20 backlog batch, are recorded in the root
  [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).

## 0.13.0 — 2026-11-18

- **Added:** an `id` input on every input component (`lily-text-input`, `lily-email-input`, the identifier inputs and the
  rest), bound to the inner `<input>`; the host carries no id. `<lily-field inputId="email">` around
  `<lily-email-input id="email">` now labels the input (P38-T3). Before, an id stayed on the host, which cannot be
  labelled.

## 0.12.0 — 2026-11-18 (breaking)

- **Breaking:** the 164 national personal identifier components (an `-input` and a `-view` for each of 82 identifier
  types) move to their own package, `@lilydesignsystem/angular-headless-identifiers`. They are removed, not re-exported; this package now has the 473 other
  catalog components.
- **Migration:** install `@lilydesignsystem/angular-headless-identifiers` and import the identifier components from it; their props, class hooks and behaviour
  are unchanged.

## 0.11.0 — 2026-11-16 (breaking)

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

## 0.10.0 — 2026-11-14

- Added: the record lists, one per section of a patient's record, sharing one never-blank status contract (`known`, `none-known`, `not-recorded`, `unavailable`, `omitted`): `record-list`, `allergy-record-list`, `medication-record-list`, `problem-record-list`, `immunization-record-list`, `procedure-record-list` and `device-record-list`, each with its `-item`.
- Added: the healthcare display components `observation-view`, `medication-view`, `decision-support-card`, `early-warning-score-view`, `age-view`, `body-map` and `numeric-rating-scale-picker`, and the `clinical-format` module (`formatQuantity` with FHIR's comparator, `ageParts`, `toIsoDuration`) where the library is TypeScript.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.9.0 — 2026-11-06 (breaking)

- Breaking: `TabPanel` gains `selected`, and one with no `selected` is now hidden, as in every other catalog.
- Fixed: `ErrorSummary` gains `title`, `role="alert"`, `tabindex="-1"` and `aria-labelledby`. `TabPanel` gains `labelledBy`, `role="tabpanel"` and `tabindex="0"`.
- Fixed: `error-message` has `role="alert"`.
- Fixed: `horizontal-scroller` End in right-to-left now goes to the far edge, not the start.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.8.0 — 2026-11-05 (breaking)

- Breaking: `tag-input` is `tag-input-div` (`TagInputDiv`), rooted on a `<div role="group">`, with one shape in every catalog. The class `.tag-input` is `.tag-input-div`, and the field is `.tag-input-div-field`.
- Fixed: Enter adds a tag, through the new `added` output; before, it could not add one.
- Fixed: every component survives prerendering and hydration. Seven modals threw `document is not defined` when open on first render, and eight popovers lost `popover` in the static HTML.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

## 0.7.2 — 2026-11-03

- Fixed: the package builds again. The internal `listbox-machine` is no longer re-exported, which had declared `ListboxNavigation` twice. The published barrel now exports every component in the catalog (recent components were missing). Dependencies updated within range (Angular 22.2.4).

## 0.7.0 — 2026-10-23 (three components)

- New: `HeatmapChartWithYearOfDays`, `MiddleTruncation`, `WheelPicker` (`lily-heatmap-chart-with-year-of-days`, `lily-middle-truncation`, `lily-wheel-picker`).
- `HeatmapChartWithYearOfDays`: a `HeatmapChart` for one year of days (required `year` and `weekStart`, reflected as `data-year` and `data-week-start`; a week-column by weekday-row layout contract).
- `MiddleTruncation`: a string shortened in the middle to fit its width, keeping the start and the end; the shortened text is `aria-hidden` and the full text stays in the accessibility tree; `ellipsis` is required and has no default.
- `WheelPicker`: a vertical single-select listbox where the selection follows the cursor (arrows, Home/End, Page keys, type-ahead, optional loop).
- Contract fix: `Slider`'s documented root is `<input type="range">` (the docs said `<div>`); `aria-valuetext` documented. `Button` documents the pending-action pattern (`aria-busy`, `aria-disabled`, never `disabled`).
- The 57 reference themes style the new components. See the repository CHANGELOG (2026-10-23).

## 0.6.0 — 2026-10-14 (scrollspy, link counts)

- `ContentsNav` gains scrollspy (`spy`): the link of the section in view gets `aria-current` and `data-active`. Inputs `spy`, `offset`, `root`, `current`; two-way `[(active)]`.
- `ContentsLink` gains `count` and `countLabel`: a visible, localised count inside the link, with `data-count` (and `data-complete` at 0).

## Unreleased — 2026-10-11 (labels and contracts)

`RadioGroup` and `CheckboxGroup` render a `<fieldset>` with their group role; `SegmentGroupItem` is a `<button role="radio">` with `checked`, `value` and `disabled`; `Tag` is a `<span>`, not a live region unless `live` is set. See the repository CHANGELOG (2026-10-11).

## 0.5.0 — 2026-10-06

**Breaking.** `DateRange` is now a `<fieldset class="date-range" aria-label>` holding two
`<input class="date-input" type="date" aria-label>` (it was a bare `<div>`); new inputs `startLabel` and `endLabel`
and two-way `start` / `end` models. `ReviewDate` renders a `<time class="review-date" datetime>` (was a `<div>`);
new `datetime` input. See the monorepo CHANGELOG, "`DateRange` is a fieldset everywhere".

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

**`Listbox` and `IconButton` extended, additively, so the `*-helpers`
catalog's picker components can compose them instead of hand-rolling
equivalent markup/keyboard logic — porting the same refactor already
done for the Svelte catalog.** Both components had zero real consumers
elsewhere in this catalog before the change (confirmed by search) —
full suite (1027 tests) stays green.

- `IconButton` and `Listbox` gain `baseClass` (defaults `"icon-button"`
  / `"listbox"`, unchanged) replacing the hardcoded prefix outright
  instead of appending to it, plus a public `focus(options?)` method
  (Angular CDK's `FocusableOption` idiom) so a composing consumer can
  focus the real rendered element — neither component previously
  exposed any way to do that. `IconButton` also gains a public `element`
  getter (the real `<button>` itself) for a consumer that needs the raw
  node rather than just a focus action — e.g. `date-time-picker`
  remembering it as a focus-restoration target and doing an
  `instanceof HTMLElement` check against it. Both components' selector host tag
  (`<lily-icon-button>` / `<lily-listbox>`) is now unconditionally
  `display: contents` (via `host: { style: ... }`): Angular's component
  model always emits a real host element for its own selector, unlike
  Svelte's no-wrapper-root option, so composing either inside another
  component's template would otherwise insert a visible extra box
  between that component's root and the real `<button>`/`<div>` —
  the same "structurally required inline style" exception already
  documented for `ThemeProvider` in spec/headless/index.md.
- `Listbox` gains an opt-in `navigation="active-descendant"` input
  (default remains `"roving-focus"`, which was — and remains —
  entirely inert: this component shipped with no keyboard handling of
  any kind, so there was no existing behaviour to preserve beyond "does
  nothing"). Implements the full WAI-ARIA APG listbox keyboard
  contract via a virtual cursor: two-way `activeIndex` (a `model()`
  signal, this catalog's established bindable-state idiom — see
  `picker-bar`'s own contract note), mirrored to `aria-activedescendant`,
  plus `clamp` (vs. wrap), `typeahead`, `pageSize` paging, and
  `activate`/`escape`/`tabOut` outputs.
- `aria-haspopup`/`aria-expanded`/`aria-controls`/`disabled` added to
  `IconButton` as named inputs (Angular has no generic
  spread-onto-inputs mechanism — see `picker-bar`'s own note on the
  same constraint — so these are explicit rather than a rest-prop
  spread); click/keydown wiring needs no new API at all, since a
  native `(click)`/`(keydown)` binding on `<lily-icon-button>` already
  catches events bubbling up from the real inner `<button>`.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-angular-headless` → `@lilydesignsystem/angular-headless`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-angular-headless`'s last published version (`0.1.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.2.0 — 2026-08-26

Angular 22 support. Built and verified on Angular 22.1 (ng-packagr
22.1, TypeScript 6.0, vitest 4, jsdom 30, Storybook 10); the peer
range widens to `>=20.0.0 <23.0.0`, so Angular 20 and 21 consumers are
unaffected. All 1,010 spec cases and the 491-story Storybook build
pass on the new toolchain. No component behaviour change.

## 0.1.1 — 2026-08-26

Fixed: **every typed input component rendered `type="text"`** — all 25
of them (radio, checkbox, date, email, file, password, range, tel, url,
week, and the rest), a generator artifact that survived because no spec
asserted an input's type. Radio buttons were text boxes to the browser
and to assistive technology. Each of the 25 now renders its canonical
type from `components/{slug}/AGENTS.md`, each spec asserts it (the new
assertions were seeded-fault-checked), and the suite grows 985 → 1,010
cases. Found via an axe `target-size` finding on the Angular example
app's settings page, whose "radios" were undersized text inputs.

## 0.1.0 — 2026-08-26

First published release: the Angular 20 headless component library (standalone, signal-based, OnPush),
covering all 491 catalog components with per-component tests.

Numbered 0.1.0 deliberately. In-tree version numbers existed before
this release, but nothing was ever published under this name, and a
first release numbered higher would imply registry history that never
existed — the same reasoning the helper packages recorded at their
July 2026 reset. Sibling packages (svelte, react, vue) are on their
own version lines.
