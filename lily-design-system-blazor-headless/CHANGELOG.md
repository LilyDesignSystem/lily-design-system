# Changelog

This subproject is a directory of the canonical Lily Design System™ monorepo,
and does not keep a separate change history.

**The canonical changelog is
[CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).** It records every change to
this subproject, with reasoning, alongside the rest of the system.

Release highlights and project news: [NEWS.md](NEWS.md).

---

Lily™ and Lily Design System™ are trademarks.

## Unreleased

- **Fixed:** a number, date or time box is no longer written over while you type in it. Removing one part of a date wiped all three, and a half-typed number such as "-5" could leave "5".
- **Added:** sorting on the five table header cells: `aria-sort`, `data-sort-order` and a sort button.

- **Fixed:** `progress-circle` drew as empty at every value in the reference themes. It now sets `--progress` (0–100, how far through its range), which they draw; a `style` you pass is kept (in Angular, on the host element).

- **Fixed:** a themed `dial` looked the same at every value. It now sets `--dial-value` (0–100, its position within the range), which the reference themes draw; a `style` you pass is kept (in Angular, on the host element).

## 0.19.0 — 2026-12-28

- **Fixed:** `NestNav` with a bound `Path` no longer closes a level, and drops focus, when a button is pressed again before the server has answered the last press (tasks.md P99-T5).
- **Fixed:** `GoToTop` and `SectionLink` link to `#top` when no `Href` is given, as the other catalogs do; before, `href=""` pointed at the page itself (tasks.md P96-T76).
- **Fixed:** `SortableListItem` lays the moved row out as soon as it restores focus, so Firefox does not send the next key to `<body>` (tasks.md P77-T1).
- **Added:** `name` and `form` on `PinInputDiv` and `Editable`. A form now submits the code, or the value shown; before, what was typed was left out (tasks.md P103-T8).

## 0.18.0 — 2026-12-27

- **Fixed** nested navigation now skips unavailable controls, returns focus to the current opener after a render and keeps its path when a listener edits the reported values.
- **Added:** `Name` and `Form` on `InputWithMask`, `MentionsInput`, `PasswordInputOrTextInputDiv`, `TextAreaInputWithCharacterCounter` and `TextInputWithSearch`. They go on the inner control, so a form now submits what was typed; before, `name` landed on the wrapper and the value was left out (tasks.md P96-T58).

## 0.17.0 — 2026-12-27

- **Fixed:** Field descriptions and error state reach the control. Scroller video previews accept localized descriptions and respect the requested preload setting, including `none`. The default remains `auto`.
- **Fixed:** in `Autosuggest`, `Cascader`, `Combobox`, `Editable`, `InputWithMask`, `MentionsInput`,
  `MultiSelectWithExtras`, `PasswordInputOrTextInputDiv`, `SelectWithExtras`, `TextAreaInputWithCharacterCounter` and
  `TreeSelect`, your `aria-describedby`, `aria-invalid`, `aria-errormessage`, `aria-label` and `aria-labelledby` stayed on
  the wrapper, where a screen reader does not read them. They now go to the control that takes focus, as in Svelte,
  React, Vue and Solid; a wrapper with a `role` keeps them.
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
- **Fixed:** `MenuGroup` shows its label as `menu-group-heading`, hidden from assistive technology, as in Svelte; the group had a name nobody could see.
- **Fixed (accessibility):** `StatusLight` with no content rendered an empty span: nothing to see or announce. It now renders the dot and the visible label, as in Svelte; content still replaces them (tasks.md P96-T76).
- **Fixed:** `SearchInput`: Escape clears the text and stops there, so a dialog or popup around the field stays open; WebKit did neither by itself. The component now loads `SearchInput.razor.js`, so a bUnit test that renders it needs `JSInterop.Mode = JSRuntimeMode.Loose` or a set up for `SearchInput.ModulePath` (tasks.md P96-T60).
- **Added:** `Expander` takes `Trigger` (the button's content in place of the label), `Actions` (controls beside the button, never inside it, in `.expander-actions`) and `Region` (off when the content names itself), as in Svelte and React (tasks.md P96-T75).
- **Fixed:** `Expander` renders its stable sub-classes, `expander-trigger` on the button and `expander-content` on the content, so a theme's rules reach them (tasks.md P96-T75).
- **Fixed:** `Splitter`: a `Value`, `Min`, `Max` or `UnitSize` changed from outside moved `aria-valuenow` but not the divider. `--splitter-position` is rendered now, a value outside the range is reported in range, and a comma-decimal culture writes a point (tasks.md P85-T9).
- **Fixed:** `CurrencyInput`: a new `Locale` left the text as it was, so "12,50" typed in French was read as 1250 at the next edit in English. A readable amount is now written for the new locale; text that cannot be read stays (tasks.md P98-T16).

## 0.16.0 — 2026-12-24

- **Fixed:** the XML comments of five record list items were malformed, so an editor showed no help for those parameters (tasks.md P99-T12).
- **Fixed (accessibility):** `NavigationMenu` in overflow mode: when the row widens and the focused More button goes, the first link it held takes focus. Focus was lost to the page (WCAG 2.4.3; tasks.md P98-T9).
- **Fixed:** `ActionGroup`, `Combobox`, `ContextMenu`, `ContextualHelp`, `DropdownMenu`, `Popover`, `Popup` and `SplitButton` opened by the page while their script was still loading said they were open and showed nothing, until closed and opened again. The popup now shows as soon as the script is ready (tasks.md P99-T3).
- **Added:** `TagInputDiv` takes `Parse`, which splits text into tags for Enter and paste and keeps only the rejected ones in the field, and `InputAttributes`, more attributes for the field (tasks.md P85-T9).
- **Added:** `Tooltip` takes `Trigger`, a function that returns the trigger's `ElementReference`, for one with no id (tasks.md P85-T10). `Splitter` takes `UnitSize`, pixels per unit, for a drag relative to where it was pressed. `ClipboardCopyButton` takes `Copy` (the text at click time), `Fallback` (an element whose text is selected when the copy fails) and `Duration` (tasks.md P85-T9).
- **Added:** `TextAreaInput` takes `AutoResize`, off by default: the field grows and shrinks with its text, never below `rows`. `DropdownMenu` takes `MenuLabel`, `InitialFocus`, `TriggerAttributes` and `PopupAttributes` (tasks.md P85-T8, P87-T16).
- **Added:** `TextLength.Measure` and `TextLength.Of` count a text once for a field's validator and its counter, by what a person sees as one character, by code point or as a native `maxlength` does. `CharacterCounter` takes `Threshold`, below which it says nothing, and `Format`, for your own words (tasks.md P85-T31).
- **Changed (accessibility):** visible text can name every input and group, as in Svelte. `Label` is optional on 66 components, and an empty one renders no `aria-label`. `InputId` (for a `<label for>`) and `LabelledBy` name the control inside `Autosuggest`, `Cascader`, `Combobox`, `Editable`, `InputWithMask`, `MentionsInput`, `MultiSelectWithExtras`, `PasswordInputOrTextInputDiv`, `SelectWithExtras`, `TextAreaInputWithCharacterCounter` and `TreeSelect`; `LabelledBy` names `WheelPicker`. The fields inside `TagInputDiv` and `PinInputDiv` take the group's name (WCAG 2.5.3, 4.1.2; tasks.md P85-T24).
- **Fixed:** in `DropdownMenu` and `ContextMenu`, Enter or Space on a disabled item (`aria-disabled="true"`) ran its action. It no longer does, and nor does it in `Menu`, `MenuBar` or a tree. The arrow keys skip disabled, hidden and inert items, Tab closes the menu and goes on from what opened it, and a letter moves to the next item that starts with it (tasks.md P87-T16, as Svelte).
- **Added:** `CheckListItem` `CheckedChanged` (`@bind-Checked`), `Name`, `Value` and `Description` (after the label, linked with `aria-describedby`) (tasks.md P96-T43, as Svelte's P96-T30).

## 0.15.0 — 2026-12-16

- **Added:** `Splitter` drags with a pointer (capture, cancel and lost capture handled, listeners only while dragging), takes `Step`, and reports the settled value once per moving key press and once per drag through `OnCommit` (tasks.md P85-T9).
- **Added:** `DropdownMenu` opens as the APG menu button does: Enter, Space and ArrowDown on the trigger open it on the checked item or the first, ArrowUp on the last, and a pointer opening focuses the menu itself (tasks.md P85-T8). Its trigger takes custom content, and the trigger and menu carry the `dropdown-menu-trigger` and `dropdown-menu-popup` hooks for anchor positioning.
- **Changed:** a pointer click on a `DropdownMenu` trigger now focuses the menu, not its first item; the arrow keys then move to an item (tasks.md P85-T8).
- **Added:** `Collapsible`'s summary can be markup (a heading, chevron and state badge), and `Expander` takes `focusOnOpen`; closing an `Expander` with focus inside returns focus to its button (tasks.md P85-T7).
- **Fixed:** a collapsed `Expander` no longer points `aria-controls` at a region that is not in the page (tasks.md P85-T7).
- **Added:** `Alert` takes `headingLevel` (1 to 6), rendering its heading as a real heading with class `alert-heading`, and an `actions` slot after the message in `alert-actions`, for a first-load panel that needs a page heading and a warning with a retry button (tasks.md P85-T7).
- **Fixed:** `RadioInput`, `CheckboxInput`, `TextInput`, `Form` and `Table` take their name from a visible `<label for>`, a wrapping `<label>`, a heading (`aria-labelledby`) or a `<caption>`: `label` is optional and an empty one renders no `aria-label`, so it never overrides visible text; `CheckboxInput` no longer warns when a `<label for>` names it (tasks.md P85-T6).
- **Added:** `Alert`, `Notification` and `Toast` take `Live="none"`: the role stays and no `aria-live` is rendered, so a modal manager can hide the region (tasks.md P85-T5).
- **Breaking:** `Badge` is a live region only when asked (tasks.md P85-T5). With `live` it renders `role="status"`; without it, a static badge has no role, or `role="img"` when a `label` names it (`aria-label` is not allowed on a plain `<span>`). A badge whose content changes, such as an unread count, needs `live` to stay announced; a list of static tags is no longer one live region per tag.
- **Fixed:** closing a dialog beneath another one leaves focus in the dialog on top (`Drawer.razor.js`, which every modal overlay opens through; tasks.md P85-T20).
- **Breaking (renamed):** `editable-form` is now `inline-edit-form` (`EditableForm` → `InlineEditForm`, class `inline-edit-form`), tasks.md P84-T4. There is no alias: rename the old name in your code.
- **Fixed:** `inline-edit-form` no longer cancels on an Escape that a widget inside it has already handled (`event.defaultPrevented`), such as a combobox closing its list.
- **Added:** `Live` and `Atomic` parameters on every component with a live region (`alert`, `banner`, `beach-ball`, `file-upload`, `loading`, `medical-banner`, `newsletter-signup`, `notification`, `progress-spinner`, `scroller`, `sonner`, `streaming-text`, `super-banner`, `timer-button`, `toast` and `validation-list`). Defaults are unchanged.
- **Added:** `CollectionListItem` takes `WholeItemLink`: with `Href`, the heading link carries `data-lily-item-link`, so the themes' "Whole-item link" section makes the whole item its target (tasks.md P83-T1).

## 0.14.0 — 2026-12-10 (behaviour changes)

- **Fixed:** `CurrencyInput` has `Min` and `Max`: an amount beyond one sets `data-amount-out-of-range` and `aria-invalid="true"`, and keeps its value (tasks.md P65-T18).
- New: nest navigation, `nest-nav`, `nest-list`, `nest-list-item`, `nest-button` and `nest-back-button`: one level of a hierarchy shown at a time, with a way back and focus following the level (experimental; tasks.md Phase 66).
- **Fixed:** a disabled `quantity-input-div` with one unit still submitted `{name}-unit`: the hidden field was not disabled (tasks.md P65-T7).
- **Fixed:** `CurrencyInput` kept the typed text when the parent set the value back to what it was before the edit (10, type 20, then an undo or reset to 10 left 20 on screen). Any change of the value is now followed (tasks.md P65-T5).
- **Fixed:** `currency-input` with a `locale` removed a grouping separator wherever it was, so "12,50" in en-GB (or "12.50" in de-DE) was read as 1250. It is now refused (`not-a-number`); grouping is read only where the locale puts it (tasks.md P65-T1).
- **Behaviour change:** a value set from outside is now written with the locale's decimal mark and digits ("12,5" in de-DE), not as `String(value)`, which appending a digit turned into another amount.
- **Fixed:** the locale's own digits (Arabic, Persian, Bengali, Thai and others) and direction marks are read.

## 0.13.0 — 2026-12-01 (behaviour changes)

- **Behaviour change:** `currency-input` takes an optional `locale` and reads the typed text with that locale's separators ("12,50" in fr-FR is 12.5, "1 234,5" is 1234.5), refusing decimals the currency does not have (JPY). Text that cannot be read now stays on screen as typed, sets `Value` to null and sets `data-amount-invalid` ("not-a-number" or "decimals"), where it used to be emptied (tasks.md P54-T2). The reading is the new `AmountText`, read when the field changes.
- `CurrencyInput` renders `inputmode="decimal"`, as every other catalog does.
- **Fixed:** `TabBar`'s arrow keys swap in right-to-left, move on Up and Down when `aria-orientation` is vertical, and pass over a disabled tab; the keys are `attachTabs` in the generated `ActionBar.razor.js`, and `TabBar.razor.js` is gone (tasks.md P50-T25).
- **Added:** props, parts and callbacks ported from Svelte across many components, among them `Card`'s heading and whole-card link, `Scroller`'s parts, `TransferList`'s parts, `RepeatableFieldset`'s callbacks and the value views' values; `MentionsInput` raises `OnQuery`, `ThemeProvider` applies its theme, `Meter` and `Progress` default `max` to 100 (P49-T15).
- **Fixed:** the IPS section steps aside above a record list in conflict, so it never prints none known above an entry (P50-T29).

## 0.12.0 — 2026-11-25 (behaviour changes)

- **Behaviour change:** `observation-view` shows only the words of an `entered-in-error` result; `showWithdrawn`, for an authorised history view, adds its former value struck through. A result that is not final and has no `statusLabel` shows no value. A withheld or withdrawn result renders no flag, range, meter or `data-interpretation`. `registered` and `unknown` are new.
- **Behaviour change:** `ClinicalFormat.AgeParts` refuses a year, a year and month, a time with no offset, an offset beyond 14:00 and an impossible date, and gives whole days or longer for a date with no time. A value finer than 20 decimal places is refused, not shown as 0. `FormatProportion` adds no digits to a percent. No formatter error holds the value it was given.
- **Added:** `Precision` on the quantity and range formatters, for a result's recorded precision; durations accept `,` as the decimal sign.
- **Fixed:** `DateTimeView` takes `Value` and `Format` and writes `datetime`. `Fieldset` `Legend`; `Caption` on the calendar, data, Gantt and kanban tables; `Scope` on the five header cells (`col` by default); `Pressed` on `Button` and `IconButton`; `Urgent` on `Notification` and `Toast`; `Heading`, `Role` and `Live` on `Alert`; `Decorative` on `Icon` and `Character`; `Status` on `StepListItem` and `ValidationListItem`. These write no empty `aria-label`.

## 0.11.1 — 2026-11-24

- Targets .NET 11 (`net11.0`); the previous release targeted .NET 10.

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
