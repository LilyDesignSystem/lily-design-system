# Changelog — @lilydesignsystem/solid-headless

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the package follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).
- **Added:** sorting on the five table header cells: `aria-sort`, `data-sort-order` and a sort button.

- **Fixed:** `progress-circle` drew as empty at every value in the reference themes. It now sets `--progress` (0–100, how far through its range), which they draw; a `style` you pass is kept (in Angular, on the host element).

- **Fixed:** a themed `dial` looked the same at every value. It now sets `--dial-value` (0–100, its position within the range), which the reference themes draw; a `style` you pass is kept (in Angular, on the host element).

## 0.12.1 — 2026-12-29

- The code is unchanged from 0.12.0. Released straight to npm `latest`.

## 0.12.0 — 2026-12-28

- **Fixed:** `GoToTop` and `SectionLink` link to `#top` when no `href` is given, as the other catalogs do; before, the `<a>` had no `href`, so the keyboard could not reach it (tasks.md P96-T76).
- **Added:** `current` on `SectionListItem` (`data-current`) (tasks.md P96-T76).
- **Fixed:** a `SortableListItem` moved up and pressed again at once no longer loses the key in Firefox, which lays the moved row out late (tasks.md P77-T1).
- **Added:** `name` and `form` on `PinInputDiv` and `Editable`. A form now submits the code, or the value shown, and a reset restores it; before, what was typed was left out (tasks.md P103-T8).

## 0.11.0 — 2026-12-27

- **Fixed** nested navigation now skips unavailable controls, returns focus to the current opener after a render and keeps its path when a listener edits the reported values.
- **Added:** `name` and `form` on `InputWithMask`, `MentionsInput`, `PasswordInputOrTextInputDiv`, `TextAreaInputWithCharacterCounter` and `TextInputWithSearch`. They go on the inner control, so a form now submits what was typed; before, `name` landed on the wrapper and the value was left out (tasks.md P96-T58).

## 0.10.0 — 2026-12-27

- **Fixed:** Field descriptions and error state reach the control. Scroller video previews accept localized descriptions and respect the requested preload setting, including `none`. The default remains `auto`.
- **Fixed:** in `Autosuggest`, `Cascader`, `Combobox`, `Editable`, `InputWithMask`, `MentionsInput`,
  `MultiSelectWithExtras`, `PasswordInputOrTextInputDiv`, `SelectWithExtras`, `TextAreaInputWithCharacterCounter` and
  `TreeSelect`, your `aria-describedby`, `aria-invalid`, `aria-errormessage`, `aria-label` and `aria-labelledby` stayed on
  the wrapper, where a screen reader does not read them. They now go to the control that takes focus, as in Svelte,
  React and Vue; a wrapper with a `role` keeps them.
- **Fixed:** an `aria-describedby` you pass to `AlertDialog`, `Coachmark`, `PopconfirmDialog`, `DateField` or
  `SignaturePad` replaced its description, error or attestation. It is now read after it, as in Svelte (tasks.md P96-T46).
- **Fixed:** an `aria-describedby` you pass to `Field` replaced the description and error ids on `as="fieldset"`, so
  neither was read. It is now read after them. On a plain field it goes to the control, as in Svelte, not the wrapper
  (a wrapper with a `role` keeps it) (tasks.md P96-T46).
- **Fixed:** without `showModal()`, a modal inside a shadow root now makes the page around it inert, which it did not.
  A modal nested in another also stays usable when it opened before the one holding it (tasks.md P96-T54).
- **Fixed:** `ContextMenu` lost focus to the page in Firefox after a right-click: the menu is shown again after that
  click's release, and then had nothing to give focus back to on Escape, a chosen item or Tab. With every item disabled, the
  menu itself now takes focus (tasks.md P85-T17).
- **Fixed:** `SelectWithExtras` and `MultiSelectWithExtras` take `name` and `form` to their `<select>`. They landed on the wrapper `<div>`, so a posted form left the choice out (tasks.md P96-T76).
- **Fixed:** `InfoState` renders the sub-classes themes style (`info-state-illustration`, `-title`, `-description`, `-action`); it had none. `GovernmentBanner`'s header text also has `government-banner-headline`, and `NewsletterSignup`'s email field is named `email` with `method="post"`, as in Svelte; before, a posted form left the address out (tasks.md P96-T76).
- **Fixed:** `Combobox` lost the first character typed, and `MentionsInput` with a controlled `expanded` lost more (typing `@ad` left `d`), in Chromium and WebKit: Solid drew the old value back before its delegated `input` handler ran. Both now listen on the field itself (tasks.md P96-T77).
- **Added:** `Expander` takes `trigger` (the button's content in place of the label), `actions` (controls beside the button, never inside it, in `.expander-actions`) and `region` (off when the content names itself), as in Svelte and React (tasks.md P96-T75).
- **Fixed:** `Expander` renders its stable sub-classes, `expander-trigger` on the button and `expander-content` on the content, so a theme's rules reach them (tasks.md P96-T75).
- **Fixed:** `AccordionListItem`, `Collapsible`, `Details`, `HamburgerMenu` (`open`), `Expander` (`expanded`), `TaskListItem` (`checked`) and `ToggleButton` (`pressed`) took the prop once and ignored later changes, so a parent could not open, close, check or press them (tasks.md P96-T60).
- **Fixed (accessibility):** `Expander` closed by its parent while focus was inside gives focus back to its button; it fell to the page (WCAG 2.4.3).
- **Fixed:** `SearchInput`: Escape now clears text that is there in every browser, and stops there so a dialog or popup around the field stays open; on an empty field it passes through. In WebKit the first Escape closed a modal dialog and kept the text (tasks.md P96-T60).
- **Fixed (accessibility):** in Safari, which does not focus a button it is clicked on, closing a dialog or drawer opened by a click gave focus to nothing; it now goes back to the button (WCAG 2.4.3; tasks.md P85-T38).
- **Fixed:** `CurrencyInput`: a new `locale` left the text as it was, so "12,50" typed in French was read as 1250 at the next edit in English. A readable amount is now written for the new locale; text that cannot be read stays (tasks.md P98-T16).

## 0.9.0 — 2026-12-24

- **Fixed (accessibility):** `NavigationMenu` in overflow mode: when the row widens and the focused More button goes, the first link it held takes focus. Focus was lost to the page (WCAG 2.4.3; tasks.md P98-T9).
- **Added:** `TagInputDiv` takes `parse`, which splits text into tags for Enter and paste and keeps only the rejected ones in the field, and `inputAttributes`, more attributes for the field (tasks.md P85-T9).
- **Added:** `Tooltip` takes `trigger`, the element itself, for one with no id, in a portal or a shadow root (tasks.md P85-T10). `Splitter` takes `unitSize`, pixels per unit, for a drag relative to where it was pressed, and its position follows a value set from outside. `ClipboardCopyButton` takes `copy` (the text at click time), `fallback` (an element whose text is selected when the copy fails) and `duration`; a second copy starts the time again (tasks.md P85-T9).
- **Added:** `DropdownMenu` takes `menuLabel`, `initialFocus`, `triggerAttributes` and `popupAttributes`: a menu name apart from the button's, opening on the first item though a later choice is checked, and more attributes for the trigger and the popup. An ArrowDown opening passes the trigger as the popover's source, so CSS anchor positioning places it under the button (tasks.md P85-T8, P87-T16).
- **Added:** `TextAreaInput` takes `autoResize`, off by default: the field grows and shrinks with its text, never below `rows` (tasks.md P87-T16).
- **Added:** `Dialog` and `AlertDialog` take `initialFocus` and `returnFocus`, for where focus goes on opening and on closing: an element, or a function that finds one. `Dialog` and `Drawer` take `closeOnBackdrop`, off by default: a click on the backdrop closes them, and a text selection dragged out does not. `AlertDialog` takes `headingLevel`, which makes its title a heading, and `dismissible` (`false`), for a decision that needs one of its buttons; its parts have the classes `alert-dialog-content`, `alert-dialog-title` and `alert-dialog-description` (tasks.md P85-T16).
- **Changed (accessibility):** a visible label can name the inputs made of several parts. `inputId` (for a `<label for>`) and `labelledBy` name the control inside `Autosuggest`, `Cascader`, `Combobox`, `Editable`, `InputWithMask`, `MentionsInput`, `MultiSelectWithExtras`, `PasswordInputOrTextInputDiv`, `SelectWithExtras`, `TextAreaInputWithCharacterCounter` and `TreeSelect`; `labelledBy` names `WheelPicker`; `aria-labelledby` names the eight groups such as `DateRange` and `TagInputDiv`, with their fields. `label` is then optional, and an empty one renders no `aria-label` (WCAG 2.5.3, 4.1.2; tasks.md P85-T24).
- **Changed (accessibility):** a `<legend>` written inside, or `aria-labelledby`, can name any of the nine fieldset groups (`RadioGroup`, `CheckboxGroup` and the rating and colour groups): `label` is optional, an empty one renders no `aria-label`, and the development warning counts the legend (tasks.md P85-T24).
- **Changed (accessibility):** a visible label can name any of the 37 input components (`EmailInput`, `DateInput`, `Select` and the rest): with a `<label for>`, a wrapping `<label>` or `aria-labelledby`, `label` is optional. An empty `label` no longer renders an empty `aria-label`, and the development warning no longer fires for a field its visible label names (WCAG 2.5.3, 4.1.2; tasks.md P85-T24).
- **Added:** `measureText` and `textLength`: one count, with its limit, what remains and whether it is over, for a field's validator and its `CharacterCounter`. It counts what a person sees as one character (an emoji with a skin tone is one); `unit: "utf16"` matches a native `maxlength` (tasks.md P85-T31).
- **Added:** `CharacterCounter` takes `threshold` (silent below it, with `data-below-threshold`) and `format` (your words, such as "12 characters left"), as in Svelte. A count that has not changed starts no timer.
- **Fixed (types):** `FieldControlProps` is exported.
- **Fixed:** in `DropdownMenu` and `ContextMenu`, Enter or Space on a disabled item (`aria-disabled="true"`) ran its action. It no longer does, and nor does it in `Menu`, `MenuBar` or a tree. The arrow keys skip disabled, hidden and inert items, Tab closes the menu and goes on from what opened it, and a letter moves to the next item that starts with it (tasks.md P87-T16, as Svelte).
- **Changed (accessibility):** `Field` follows Svelte's contract (tasks.md P86-T3, P86-T10). The error is no longer `role="alert"`: several fields failing at once each interrupted the screen reader; the control names the error, and the `error-summary` announces on submit. **Check that each field's `inputId` is the id of its control**: that is what links the label and the error. **`required` no longer adds an asterisk:** give `requiredText` (and `optionalText`) your own words, read with the label. New: `errorPrefix`, `errorPosition`, `describedBy`, `as="fieldset"` for a group of controls, a function child that receives `{ id, describedBy, invalid }`; the classes `field-label`, `field-description` and `field-error`; and `data-invalid` while an error is shown.
- **Fixed (clinical safety):** `TimeoutDialog`: when Escape closes a session warning the app now hears of it (`onChange(false)`; the app's own `onCancel` and `onClose` are still called), so the next warning opens; before, it never showed again. A `close` event that arrives after the next warning has opened is ignored. New: `dismissible` (false refuses Escape). An empty `label` renders no `aria-label` (tasks.md P86-T3, as Svelte).
- **Added (clinical safety):** `entryCount` on the seven record lists (`AllergyRecordList`, `MedicationRecordList`, `ProblemRecordList`, `ImmunizationRecordList`, `ProcedureRecordList`, `DeviceRecordList`, `RecordList`) and on `InternationalPatientSummarySection`. Given the number of entries you render, server HTML, a printed summary or a page whose script failed no longer says none are known above an entry: a list shows `conflictLabel` and `data-status="conflict"`, and a section leaves its status line out. Without it, nothing changes (HC-C17, tasks.md P86-T8).
- **Added:** `CheckListItem` `name`, `value` and `description` (after the label, linked with `aria-describedby`); `checked` follows the prop and the user's ticks, reported through `onChange(checked)`, and a form reset restores it. **Breaking:** an `onChange` now gets the boolean, not the event, and no longer goes on the `<li>` (tasks.md P96-T43, as Svelte's P96-T30).
- **Added:** `Button` `disabledFocusable`, a modifier of `disabled`: the button stays focusable with `aria-disabled="true"` instead of the native `disabled`, and a click, Enter, Space or a form's implicit submission does nothing; without `disabled` it changes nothing (tasks.md P96-T35, as Svelte's P85-T15).
- **Fixed:** `DropdownMenu` focuses its trigger when Escape or a chosen item closes the menu with focus inside. In WebKit, which never focuses a clicked button, a pointer opening then Escape left focus on the closed menu (tasks.md P96-T35).
- **Fixed:** without `showModal()` (jsdom, very old browsers), a modal dialog now makes the page behind it inert and `aria-hidden="true"`: every element beside the path from `<body>` to an open modal, each element's own values given back only after the last such modal closes, in any order. Modals beneath the top one are inert, each keeping its own value (`modal-stack.ts`, used by every modal; tasks.md P96-T31, as Svelte's P96-T22 and P85-T22).

## 0.8.0 — 2026-12-16

- **Added:** `Splitter` drags with a pointer (capture, cancel and lost capture handled, listeners only while dragging), takes `step`, and reports the settled value once per moving key press and once per drag through `onCommit` (tasks.md P85-T9).
- **Added:** `DropdownMenu` opens as the APG menu button does: Enter, Space and ArrowDown on the trigger open it on the checked item or the first, ArrowUp on the last, and a pointer opening focuses the menu itself (tasks.md P85-T8). Its trigger takes custom content, and the trigger and menu carry the `dropdown-menu-trigger` and `dropdown-menu-popup` hooks for anchor positioning.
- **Changed:** a pointer click on a `DropdownMenu` trigger now focuses the menu, not its first item; the arrow keys then move to an item (tasks.md P85-T8).
- **Added:** `Collapsible`'s summary can be markup (a heading, chevron and state badge), and `Expander` takes `focusOnOpen`; closing an `Expander` with focus inside returns focus to its button (tasks.md P85-T7).
- **Fixed:** a collapsed `Expander` no longer points `aria-controls` at a region that is not in the page (tasks.md P85-T7).
- **Added:** `Alert` takes `headingLevel` (1 to 6), rendering its heading as a real heading with class `alert-heading`, and an `actions` slot after the message in `alert-actions`, for a first-load panel that needs a page heading and a warning with a retry button (tasks.md P85-T7).
- **Fixed:** `RadioInput`, `CheckboxInput`, `TextInput`, `Form` and `Table` take their name from a visible `<label for>`, a wrapping `<label>`, a heading (`aria-labelledby`) or a `<caption>`: `label` is optional and an empty one renders no `aria-label`, so it never overrides visible text; `CheckboxInput` no longer warns when a `<label for>` names it (tasks.md P85-T6).
- **Added:** `Alert`, `Notification` and `Toast` take `live={null}`: the role stays and no `aria-live` is rendered, so a modal manager can hide the region (tasks.md P85-T5).
- **Breaking:** `Badge` is a live region only when asked (tasks.md P85-T5). With `live` it renders `role="status"`; without it, a static badge has no role, or `role="img"` when a `label` names it (`aria-label` is not allowed on a plain `<span>`). A badge whose content changes, such as an unread count, needs `live` to stay announced; a list of static tags is no longer one live region per tag.
- **Fixed:** `Dialog`, `AlertDialog`, `Drawer`, `FileDialog`, `LightboxDialog`, `Sheet` and `SlideOutDrawer` ignore a late `close` event from a dialog already taken out of the page; closing a dialog beneath another one leaves focus in the dialog on top (tasks.md P85-T20).
- **Added:** `Dialog` takes `dismissible` (default true): when false, Escape and the native cancel request leave it open. `label` is optional when `aria-labelledby` names it; an empty `label` renders no `aria-label`.
- **Breaking (renamed):** `editable-form` is now `inline-edit-form` (`EditableForm` → `InlineEditForm`, class `inline-edit-form`), tasks.md P84-T4. There is no alias: rename the old name in your code.
- **Fixed:** `inline-edit-form` no longer cancels on an Escape that a widget inside it has already handled (`event.defaultPrevented`), such as a combobox closing its list.
- **Added:** `live` and `atomic` on every component with a live region (`alert`, `banner`, `beach-ball`, `file-upload`, `loading`, `medical-banner`, `newsletter-signup`, `notification`, `progress-spinner`, `scroller`, `sonner`, `streaming-text`, `super-banner`, `timer-button`, `toast` and `validation-list`): `live` sets `aria-live` (`"polite"`, `"assertive"` or `"off"`) and `atomic` sets `aria-atomic`. Defaults are unchanged.
- **Added:** `banner` takes `label`, its `aria-label`, so its `role="region"` is a named landmark.
- **Added:** `collection-list-item` takes `wholeItemLink`: with `href`, the heading link carries `data-lily-item-link`, so the themes' "Whole-item link" section makes the whole item its target (tasks.md P83-T1).

## 0.7.1 — 2026-12-10 (published under `next`)

- **Fixed:** `sortable-list-item` lost keyboard focus for a moment after a move, so a second press of the same key in quick succession was dropped. Focus is now restored before the next key press (tasks.md P77-T1).

## 0.7.0 — 2026-12-07 (behaviour changes; published under `next`)

- New: rail navigation, `rail-nav` and `rail-link`: a named navigation rail that folds to icons, each folded link revealing its label on hover or keyboard focus (experimental; tasks.md P67).
- New: `tooltip` takes `triggerId`: the tooltip then shows on the trigger's hover and keyboard focus, stays while the pointer is on it, and Escape hides it (WCAG 1.4.13; tasks.md P67-T1).
- **Behaviour change:** the left and right arrows follow right-to-left in every component that uses them (tasks.md P68-T1).
- **Behaviour change:** arrows and other keys pressed with Alt, Ctrl or Meta are left to the browser (Back, Forward and the like), not taken by the component (tasks.md P69-T1, P69-T2).
- **Fixed:** `timeout-dialog` did not say it was modal: it now carries `aria-modal="true"` (tasks.md P50-T31).
- **Fixed:** `currency-input`'s `min` and `max` constrained nothing. An amount beyond one now sets `data-amount-out-of-range`, and with the new `minError` / `maxError` the form does not submit; the value is kept, never clamped (tasks.md P65-T18).
- New: nest navigation, `nest-nav`, `nest-list`, `nest-list-item`, `nest-button` and `nest-back-button`: one level of a hierarchy shown at a time, with a way back and focus following the level (experimental; tasks.md Phase 66).
- **Fixed:** a disabled `quantity-input-div` with one unit still submitted `{name}-unit`: the hidden field was not disabled (tasks.md P65-T7).
- **Fixed:** `currency-input` kept the typed text when the parent set the value back to what it was before the edit (10, type 20, then an undo or reset to 10 left 20 on screen). Any change of the value is now followed (tasks.md P65-T5).
- **Fixed:** `currency-input` with a `locale` removed a grouping separator wherever it was, so "12,50" in en-GB (or "12.50" in de-DE) was read as 1250. It is now refused (`not-a-number`); grouping is read only where the locale puts it (tasks.md P65-T1).
- **Behaviour change:** a value set from outside is now written with the locale's decimal mark and digits ("12,5" in de-DE), not as `String(value)`, which appending a digit turned into another amount.
- **Fixed:** the locale's own digits (Arabic, Persian, Bengali, Thai and others) and direction marks are read.
- **Fixed:** `chat-composer`'s button stops a reply when `busy` turns on after the first render. Solid sets an event handler once, so the handler chosen by `busy` at render time never became Stop; the button now reads `busy` when it is pressed (tasks.md P22-T29).

## 0.6.0 — 2026-12-01 (behaviour changes; published under `next`)

- **Behaviour change:** `currency-input` takes an optional `locale` and reads the typed text with that locale's separators ("12,50" in fr-FR is 12.5, "1 234,5" is 1234.5), refusing decimals the currency does not have (JPY). Text that cannot be read now stays on screen as typed, gives no value and sets `data-amount-invalid` ("not-a-number" or "decimals"), where it used to be emptied (tasks.md P54-T2). The reading is `readCurrencyText` in the new `amount-text` module.
- **Fixed:** `TabBar`'s arrow keys swap in right-to-left, move on Up and Down when `aria-orientation` is vertical, and pass over a disabled tab; the keys come from the shared `attachTabs` (tasks.md P50-T25).
- **Fixed:** `government-banner` opens and closes itself, as in the other catalogs (P54-T1).
- **Fixed:** the IPS section steps aside above a record list in conflict, so it never prints none known above an entry (P50-T29).

## 0.5.0 — 2026-11-25 (behaviour changes; published under `next`)

- **Behaviour change:** a record list never says none are known beside an entry (HC-C17; it did since 0.1.0): the entry stays, and `conflictLabel`, your words for the conflict, replaces the status words as the item and the name; without it the status words go. `data-status` is then `conflict`. A refuted entry, or one entered in error, does not count.
- **Fixed:** `decision-support-card` never submits the reason chosen for another alert (HC-C15; it did since 0.1.0); `cardId` names the alert.
- **Fixed:** a label with no letter or number is not words, so a blank `statusLabel` no longer shows a result without its warning (HC-C14; it did since 0.1.0).
- **Fixed:** `formatPartialDate` keeps the Gregorian calendar, and names the era, for a year or a month that falls in two of the locale's (HC-F9; it did not since 0.1.0).
- **Behaviour change:** `observation-view` shows only the words of an `entered-in-error` result; `showWithdrawn`, for an authorised history view, adds its former value struck through. A result that is not final and has no `statusLabel` shows no value. A withheld or withdrawn result renders no flag, range, meter or `data-interpretation`. `registered` and `unknown` are new.
- **Type change:** `statusLabel` is required for any `status` but `final`. `ObservationViewProps` is now a type, so an `interface` can no longer extend it; intersect it instead.
- **Behaviour change:** `ageParts` refuses a year, a year and month, a time with no offset, an offset beyond 14:00 and an impossible date, and gives whole days or longer for a date with no time. A value finer than 20 decimal places is refused, not shown as 0. `formatProportion` adds no digits to a percent. No formatter error holds the value it was given.
- **Added:** `precision` on the quantity and range formatters, for a result's recorded precision; durations accept `,` as the decimal sign.
- **Behaviour change:** invalid input throws instead of being clamped or defaulted: an empty section key, id or id prefix, or a missing required heading, in `international-patient-summary` (`IpsSectionsError`); a malformed `end` or `maxWidth` in `middle-truncation` (`TruncateMiddleError`); an index, centre or page size out of range in `wheel-picker` (`WheelPickerError`).
- The licence expression offers CC-BY-SA-4.0 where it offered CC-BY-NC-SA-4.0.

## 0.4.1 — 2026-11-22

- `meterScale` throws a `MeterScaleError` (a `RangeError` with a `reason`) for a non-finite value or range end, a reversed range, a bound not above zero and two different units, instead of returning `undefined`; `undefined` stays for no value or no range. `meterScale`, `MeterScaleError` and `formatRange` are exported from the package root.

## 0.4.0 — 2026-11-22

- `international-patient-summary-section` takes `level` (rendered as `data-level`) and optional `meta` and `warning` slots between the heading and status and the entries, and `statusPlacement` (`"list"` leaves the status words to the record list inside); nothing renders for a slot left out.
- `Details` opens a closed disclosure for print and restores it afterwards (`printOpen`, default true), and the clinical-format module gains `meterScale`; `dev-warning` accepts `globalThis.lilyWarnings = { ComponentName: false }`.

## 0.3.0 — 2026-11-21

- **Added:** `wholeCardLink` on `card`: with `href`, the heading link carries `data-lily-card-link`, so the themes' shared "Whole-card link"
  section makes the whole card its target and draws its focus ring round the card.
- **Added:** `statistic` takes a `change` (with `trend`: up, down or flat, as `data-trend`) and an "as of" time
  (`asOf` with `asOfLabel`, rendered as a `<time>`); it draws no arrow, and every word is yours.
- **Added:** `observation-view` takes `meterValue`, `meterMin` and `meterMax` (with optional `meterLow`, `meterHigh` and
  `meterOptimum`) and draws an `aria-hidden` native `<meter>`; the value, range and flag stay the text.
- **Fixed:** `tool-bar` uses the shared toolbar keys.
- Other changes in this range, including the 2026-11-20 backlog batch, are recorded in the root
  [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).

## 0.2.0 — 2026-11-18 (breaking)

- **Breaking:** the 164 national personal identifier components (an `-input` and a `-view` for each of 82 identifier
  types) move to their own package, `@lilydesignsystem/solid-headless-identifiers`. They are removed, not re-exported;
  this package now has the 473 other catalog components.
- **Migration:** install the identifiers package and change the import; the components, their props, class hooks and
  behaviour are unchanged.

  ```sh
  pnpm add @lilydesignsystem/solid-headless-identifiers
  ```

  ```tsx
  // before
  import { UnitedKingdomNationalHealthServiceNumberInput } from "@lilydesignsystem/solid-headless";
  // after
  import { UnitedKingdomNationalHealthServiceNumberInput } from "@lilydesignsystem/solid-headless-identifiers";
  ```

## 0.1.1 — 2026-11-18

- Fix: a form reset no longer empties bound fields. Solid writes a bound `value` or `checked` as the DOM property, so the
  browser's reset (which restores each field's attribute default) cleared them, and a field whose value had not changed
  was never written again. Every bound text-like `<input>`, `<textarea>`, checkbox and radio now binds `defaultValue` or
  `defaultChecked` to the same value; `Select`, `SelectWithExtras` and `ThemeSelect` put the bound value back after a
  reset; `QuantityInputDiv` marks its unit option `defaultSelected`.

## 0.1.0 — 2026-11-17

- First release: all 637 catalog components for Solid 2.0 (`solid-js` and `@solidjs/web` ^2.0.0 as peers), with the
  same root elements, class hooks, ARIA, keyboard contracts and no English defaults as the other Lily catalogs.
- Two builds: `dist/source` keeps the JSX, for the `solid` export condition (a Solid app compiles it for the browser
  or the server); `dist/index.js` is compiled for the browser, for any other bundler. Types in `dist/source`.
- `class`, not `className`. A default applies when a prop is `undefined` (`withDefaults`), and ARIA and data booleans
  render `"true"` / `"false"` (`attr`), as in the other catalogs.
- The pure modules `clinical-format` and `ips-sections` are exported beside the components.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.
