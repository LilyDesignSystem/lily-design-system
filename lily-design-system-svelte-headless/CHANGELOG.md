# Changelog — @lilydesignsystem/svelte-headless

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the package follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the built files name each file they import in full (`./search-text.js`). Without the extension webpack and Node refused them; Vite did not (tasks.md P73-T2).

- **Changed:** the components no longer use `use:` actions, which Svelte 5.62 deprecates, so a build of them is without that warning. Focus, dismissal and form reset are as before, and the `svelte` peer is still `^5.29.0`. Importing a popup, dialog or tree costs about 90 gzipped bytes more (tasks.md P99-T14).

- **Added:** `sort`, `sortOrder` and `onsort` on the five table header cells. `onsort` makes the header a button.

- **Fixed:** `progress-circle` drew as empty at every value in the reference themes. It now sets `--progress` (0–100, how far through its range), which they draw; a `style` you pass is kept (in Angular, on the host element).

- **Fixed:** a themed `dial` looked the same at every value. It now sets `--dial-value` (0–100, its position within the range), which the reference themes draw; a `style` you pass is kept. Importing `Dial` costs 65 gzipped bytes more.

## 0.27.2 — 2026-12-29

- The code is unchanged from 0.27.1. Released straight to npm `latest`.

## 0.27.1 — 2026-12-29

- **Fixed** `DescriptionList` now uses its optional `label` as the accessible name of the list. An explicit `aria-label` still takes precedence.

## 0.27.0 — 2026-12-28

- **Fixed:** a `SortableListItem` moved up and pressed again at once no longer loses the key in Firefox, which lays the moved row out late (tasks.md P77-T1).
- **Added:** `name` and `form` on `PinInputDiv` and `Editable`. A form now submits the code, or the value shown, and a reset restores it; before, what was typed was left out (tasks.md P103-T8). Importing `Editable` now costs 2.5 kB gzip (was 2.2), mostly the reset following; `PinInputDiv` 2.6 kB (was 2.4).

## 0.26.0 — 2026-12-27

- **Fixed** nested navigation now skips unavailable controls, returns focus to the current opener after a render and keeps its path when a listener edits the reported values. The Svelte NestNav import grew by 65 gzip bytes to handle focus recovery.
- **Added:** `name` and `form` on `InputWithMask`, `MentionsInput`, `PasswordInputOrTextInputDiv`, `TextAreaInputWithCharacterCounter` and `TextInputWithSearch`. They go on the inner control, so a form now submits what was typed; before, `name` landed on the wrapper and the value was left out (tasks.md P96-T58).

## 0.25.0 — 2026-12-27

- **Fixed:** Field descriptions and error state reach the control. Scroller video previews accept localized descriptions and respect the requested preload setting, including `none`. The default remains `auto`.
- **Fixed:** `ContextMenu` lost focus to the page in Firefox after a right-click: the menu is shown again after that
  click's release, and then had nothing to give focus back to on Escape, a chosen item or Tab. With every item disabled it
  no longer focuses a disabled one (tasks.md P85-T17). Importing `ContextMenu` alone costs 108 more bytes gzipped
  (2,444 to 2,552).
- **Fixed:** `QuantityInputDiv` ignores queued changes after its fieldset is disabled or the selected option disappears. Restoring the previous amount and unit adds 83 bytes to its gzipped import (2,592 to 2,675).

- **Changed:** Importing `CurrencyInput` alone costs 122 more bytes gzipped (2,666 to 2,788). It remembers the locale of a pending edit to recheck the amount when the currency or locale changes.
- **Added:** `import-sizes.tsv` also has the five grid-like helpers: `svelte-calendar`, `svelte-data-grid` (31.4 kB gzipped), `svelte-filter`, `svelte-gantt-chart` and `svelte-kanban-board`.
- **Changed:** importing one of four sliders alone costs more gzipped: `AngleSliderRangeInput` 302 bytes (1,789 to 2,091), `Dial` 92, `RangeInput` 84 and `Slider` 80. The code added keeps values on the native scale and steps, and through form resets and hydration.
- **Changed:** the recorded import sizes were measured again with Vite 8.4.6, whose bundler moves most of them by a few bytes: `TreeMenu` is 360 bytes smaller gzipped (2,273 to 1,913), `Command` and `InternationalPatientSummary` 76 larger.
- **Changed:** importing `CurrencyInput` alone costs 86 bytes more gzipped (2,554 to 2,640), and `DateField` 162 bytes less (2,936 to 2,774). `CurrencyInput` hands its field to the shared form reset code, so an edit made straight after a reset is kept; `DateField` uses that code too, in place of its own record of edits.

## 0.24.0 — 2026-12-24

- **Changed:** importing `WheelPicker` alone costs 91 bytes more gzipped (3896 to 3987). The code added guards a cancelled gesture and a page step larger than the list.
- **Changed:** importing `NavigationMenu` alone costs 74 bytes more gzipped (2,186 to 2,260). The code added moves focus when the More button goes.
- **Fixed:** a form reset is no longer lost when the page renders again before it is applied, as when its own `onreset` changes a prop. The form went on submitting the old value in `BodyMap`, `Combobox`, `CurrencyInput`, `DateField`, `NumericRatingScalePicker`, `QuantityInputDiv`, `RangeFieldset` and `SwitchButton` (tasks.md P99-T15).
- **Fixed (accessibility):** `NavigationMenu` in overflow mode: when the row widens and the focused More button goes, the first link it held takes focus. Focus was lost to the page (WCAG 2.4.3; tasks.md P98-T9).
- **Changed:** importing `TagInputDiv` alone costs 75 bytes more gzipped (2,088 to 2,163) and `Combobox` 52 (3,804 to 3,856). The code added lets a key pressed straight after a form reset start from the restored state (`after-form-reset.ts`).
- **Changed:** importing one of four components alone costs more gzipped: `ChatComposer` 101 bytes (1,678 to 1,779), `TextInputWithSearch` 53, `TagInputDiv` 46 and `AccordionCheckbox` 20. The code added keeps a draft typed before hydration or changed during a callback, and leaves cancelled and composing key presses alone.
- **Changed:** importing `RepeatableFieldset` alone costs 177 bytes more gzipped (2,109 to 2,286). The code added moves focus to the first usable field after a row is added or removed (`repeatable-focus.ts`).
- **Fixed:** `DateField`, `PinInputDiv`, `QuantityInputDiv` and `RangeFieldset` follow a form reset even when the page's own `reset` listener stops the event. The browser reset the inputs, and the bound value kept the old one.
- **Changed:** importing one component alone now costs more in 204 of the 486 components: a median of 20 bytes gzipped over all of them, and at most 1.4 KB (`MentionsInput`). The code added is shared: an accessible name that prefers a passed `aria-label` and leaves out a blank one (89 components), a form reset followed in a form inside a shadow tree or another document (58), and a disclosure marked `aria-disabled` that does not open or close (12). Each figure is for one component alone, so an application that uses several pays for the shared part once. `import-sizes.tsv` has the new figures.
- **Fixed:** a `Tooltip` showing when its `trigger` is taken away hides, instead of staying on the page (tasks.md P85-T10).
- **Fixed:** a `TextAreaInput` with `autoResize` keeps `rows` as its smallest height and its own width in every browser; CSS `field-sizing: content`, used before, ignored both. A `content-box` field is no longer taller than its text by its padding (tasks.md P87-T16).
- **Fixed (accessibility):** `labelledBy` also names the suggestion list of `Autosuggest` and `Combobox`, and `aria-labelledby` on `TagInputDiv` or `PinInputDiv` also names the fields inside. They had no name when no `label` was given (WCAG 4.1.2; tasks.md P85-T24).
- **Fixed (accessibility):** `Editable` named by `labelledBy` or `inputId`, without `label`, called its button "Ward 4, undefined". The button is now named by its value, then the visible label `labelledBy` points to (WCAG 4.1.2; tasks.md P85-T24).
- **Fixed:** in `ContextMenu`, Enter or Space on a disabled item (`aria-disabled="true"`) ran its action. It no longer does, and nor does it in `Menu`, `MenuBar` or a tree. `ContextMenu` also skips disabled, hidden and inert items, closes on Tab and goes on from what opened it, finds an item by its first letter, and takes checkbox and radio items (tasks.md P87-T16).
- **Fixed:** closing two modals at once, as when "Discard changes" closes a confirmation and the form beneath it, gives focus back to the button that opened the form. Focus was lost to the page (WCAG 2.4.3; tasks.md P85-T18).
- **Fixed (clinical safety):** `TimeoutDialog`: a session warning shown again at once stays open. The browser's `close` event for the warning before arrives late, and it shut the new one (tasks.md P86-T3).
- **Added (clinical safety):** `entryCount` on the other five record lists (`ProblemRecordList`, `ImmunizationRecordList`, `ProcedureRecordList`, `DeviceRecordList`, `RecordList`) and on `InternationalPatientSummarySection`. Given the count, server HTML, a printed summary or a page whose script failed no longer says none are known above an entry: a list shows `conflictLabel` and `data-status="conflict"`, and a section leaves its status line out. Until now only `AllergyRecordList` and `MedicationRecordList` did. Without `entryCount`, nothing changes (HC-C17, tasks.md P86-T8).

## 0.23.0 — 2026-12-18

- **Fixed:** `WheelPicker` turned by a mouse wheel or a trackpad in Firefox reported every option it passed (17 `onChange` calls for one trackpad swipe), because Firefox fires `scrollend` after each notch and each step. The wheel now settles 150 ms after its last wheel, `scroll` or `scrollend` event, and chooses once. The fix is in `shared/wheel-picker.ts`, so every catalog has it; a browser test turns a real wheel in Chromium, Firefox and WebKit (tasks.md P96-T56).
- **Fixed:** a modal opened without `showModal()` (the fallback) inside a shadow root, such as a web component's, made nothing behind it inert; the page around the component and the component's other shadow content are now inert and `aria-hidden` while it is open, and get their own values back after (tasks.md P96-T54).
- **Added:** `import-sizes.tsv`, published with the package: for each component, the minified and gzip bytes that importing it alone adds to an application (built for the browser, the svelte runtime left out), so an upgrade's cost to a bundle budget can be read before installing it. CI fails when a component's size moves by more than 2% and 64 bytes without the table being regenerated (tasks.md P96-T67, the Roadmaps tracker).
- **Added:** `labelledBy` on the eleven composites that take `inputId` (Autosuggest, Cascader, Combobox, Editable, InputWithMask, MentionsInput, MultiSelectWithExtras, PasswordInputOrTextInputDiv, SelectWithExtras, TextAreaInputWithCharacterCounter, TreeSelect): the id of a visible label that is not a `<label>`, such as a heading, set as `aria-labelledby` on the inner control. An `aria-labelledby` in the rest props still lands on the wrapper, which names nothing a screen reader stops on (tasks.md P85-T24).
- **Changed:** `TagInputDiv` with `parse`: when `onadd` rejects some of several tags added at once, by Enter or by a paste, the field keeps only the rejected tags, each followed by the separator that followed it, at the caret for a paste. Enter used to keep the whole text, so a retry added the accepted tags twice, and a paste dropped the rejected ones (tasks.md P96-T64, the Roadmaps tracker). A text whose tags were all rejected is kept as it was.

## 0.22.0 — 2026-12-17

- **Added:** `SwitchButton` `name`, `value` (default `"on"`) and `form`: with `name`, a hidden input inside the button sends `name=value` while the switch is on and nothing while it is off or disabled, as a checkbox does, and a form reset restores the first state. Examples no longer add their own hidden input (tasks.md P96-T45, a user report).
- **Added:** `Combobox` `selected` (bindable: the chosen option's `data-value`, else its text; typing clears it), `name` and `form`: with `name`, a hidden input sends the chosen value, not the words in the field, and a form reset restores the text and the selection (tasks.md P96-T45).
- **Added:** `Field` links its words to its control: the description's and error's ids go first in the control's `aria-describedby`, ahead of the consumer's own, and `aria-invalid="true"` is set while an error shows; a MutationObserver keeps the link when the control is swapped. It runs in the browser after hydration; server-rendered HTML that needs the ids before any script still spreads them from the `children` snippet (`field-control.ts`; tasks.md P96-T46, a user report).
- **Added:** `CheckListItem` `bind:checked`, `name`, `value` and a `description` snippet linked to the checkbox (tasks.md P96-T39).
- **Added:** `InlineEditForm` `closeOnSubmit` (default `true`): with `false`, a submit leaves the form open and the caller closes it, for a save that can fail (tasks.md P96-T16).
- **Changed:** `TagInputDiv` `onadd` may return `false` to refuse a tag, which keeps the text in the field for the person to correct (tasks.md P96-T16).
- **Added:** `FlexStack` and `Grid` `inlineStyle` (default `true`): with `false`, no `style` attribute is written and the layout is exposed as `data-*` for the consumer's stylesheet, for a strict `style-src` Content Security Policy.
- **Fixed:** visible text and the visually hidden words after it are separated by a no-break space first inside the hidden span, in every component that writes hidden text (the identifier views included). A plain space was lost from the text Chromium exposes to Orca, which read the two words as one (tasks.md P96-T37, P96-T41).
- **Fixed:** where `showModal` is missing, a modal `Dialog`, `AlertDialog`, `TimeoutDialog` or other `modalDialog` user now makes the page behind it inert itself: every element beside the path from `<body>` to an open modal gets `inert` and `aria-hidden="true"`. Each element's own values are recorded once and come back only after the last such modal closes, in whatever order the modals close, so a lower modal closed first no longer leaves the page in the wrong state (tasks.md P96-T22; the Roadmaps tracker, "Modal keyboard behaviour").
- **Fixed:** `DropdownMenu` returns focus to its trigger itself when Escape or a chosen item closes the menu with focus inside it. In WebKit, which never focuses a clicked button, a pointer opening then Escape left focus on the closed menu. A browser test near a viewport edge, with and without CSS anchor positioning, in every engine (tasks.md P96-T26).
- **Added:** browser tests and examples from the Roadmaps tracker (tasks.md P96-T23, P96-T26): the actions-and-focus example (Button, a link styled as an action and an unstyled disclosure; a pending action that keeps focus through a failed request and refuses a second activation), Collapsible's closed height before and after hydration under every theme in English and Welsh, and TextAreaInput shrinking back to one row after Backspace without `field-sizing`.
- **Added:** `WheelPicker` `labelledBy`, the id of a visible label, as `aria-labelledby` on the listbox; `label` is optional and an empty one renders no `aria-label`.
- **Fixed:** `WheelPicker`'s missing-name warning counted an `aria-label` or `aria-labelledby` passed through to the root `<div>`, which does not name the listbox, so an unnamed listbox went unwarned. It now counts `label` and `labelledBy` only (tasks.md P85-T24).
- **Changed:** `label` is optional on eight composites with several controls (`AddressInput`, `CalendarRangePicker`, `DateRange`, `DateTimeNowInput`, `PinInputDiv`, `QuantityInputDiv`, `TagInputDiv`, `TextInputWithSearch`): the consumer's `aria-labelledby` names the group, and an empty label renders no `aria-label` that would override it. `TagInputDiv`'s text field is named by `inputAttributes` (an `id` for a `<label for>`, or `aria-labelledby`). A group with no name is still warned about (tasks.md P85-T24).
- **Added:** `inputId` on 11 composite inputs (`Autosuggest`, `Cascader`, `Combobox`, `Editable`, `InputWithMask`, `MentionsInput`, `MultiSelectWithExtras`, `PasswordInputOrTextInputDiv`, `SelectWithExtras`, `TextAreaInputWithCharacterCounter`, `TreeSelect`): it puts an id on the inner control, so a visible `<label for>` (such as `Field`'s `inputId`) names it. `label` is then optional, and an empty label renders no `aria-label` that would override the visible text. The missing-name warning counts `inputId` as a name (tasks.md P85-T24). Angular and Blazor follow.

## 0.21.0 — 2026-12-17

- **Added:** `TagInputDiv` `inputAttributes`, more attributes for the inner field (`id`, `autocomplete`, `maxlength`, `aria-describedby`), and `parse`, which splits text into tags: Enter adds each tag it returns, and a paste that splits into several adds them all instead of inserting the text (tasks.md P85-T9).
- **Added:** `ClipboardCopyButton` `copy`, a callback that returns the text at click time (renew a session, then copy the latest link), `fallback`, an element whose text is selected for a manual copy when the copy fails, and `duration`, how long `data-copied` stays true (2000 ms by default). **Fixed:** a second copy restarts the reset instead of being cut short by the first, and unmounting clears the pending timer (tasks.md P85-T9).
- **Added:** `Dialog` and `Drawer` `closeOnBackdrop`, off by default: a click on the backdrop of the modal closes it and focus returns to the opener, as with Escape. The press must start outside the box as well, so a text selection dragged out of the dialog does not close it, and `Dialog`'s `dismissible={false}` wins. `backdropDismiss` in `components/Dialog/modal`; its listeners are on the dialog only. Browser test in every engine (tasks.md P85-T16).
- **Fixed:** `Splitter` no longer sticks in a drag when `setPointerCapture` throws because the pointer has already gone: the drag is abandoned and the next one works (tasks.md P85-T32).
- **Changed:** `RadioGroup`, `CheckboxGroup`, `ColorRadioGroup`, `EmojiCharacterRadioGroup`, `FiveFaceRatingRadioGroup`, `FiveStarRatingRadioGroup`, `NetPromoterScoreRadioGroup`, `RedAmberGreenRadioGroup` and `RedOrangeYellowGreenBlueRadioGroup` take an optional `label`: a `<legend>` written inside the group, or `aria-labelledby`, names it with visible text, and no `aria-label` overrides it. An empty `label` renders no `aria-label`; a group with no name still warns in development (tasks.md P85-T24).

## 0.20.0 — 2026-12-16

- **Fixed:** closing a modal returns focus to the button that opened it even when the click did not focus the button, as in Safari, where the active element is the page body when the dialog opens. The opener is found from the click still being dispatched (`window.event`), with no listener kept. A browser test with a button that refuses focus on mousedown failed in every engine before (tasks.md P87-T14).
- **Fixed:** with one modal above another (a session warning above a form), every modal below the top one is now `inert`, and gets its own value back when it is on top again or closes. WebKit does not do this itself: Shift+Tab from the warning reached the form beneath (the Roadmaps tracker). A lower modal that holds the top one in the DOM is left alone. Browser test in every engine (tasks.md P85-T22, P87-T14).
- **Changed:** `TimeoutDialog` opens through the shared modal engine (`Dialog/modal.ts`), as the other modals do: focus moves in by script where `showModal` is missing, goes back to what was focused when the warning opened, and the warning counts for `isTopModal`. The open-modal stack is kept on a global (`Symbol.for("lily.openModals")`), so two bundled copies and the record editor's dialog share it. Tests in jsdom and in every browser engine (tasks.md P87-T14).
- **Fixed:** a dialog's first focus (`Dialog/modal.ts`, where the component moves it: a non-modal dialog, or no `showModal`) skips a control CSS hides, under `display: none` or with `visibility: hidden`, as well as disabled, `hidden`, `inert` and closed-`details` content. **Added:** `isTopModal(dialog)` from `components/Dialog/modal`, so content that arrives late, such as a form loaded after its dialog opened, can leave focus in a modal opened above it (a session warning). Tests in jsdom and in every browser engine (tasks.md P87-T14, the Roadmaps tracker).
- **Added:** `Tooltip` `trigger`, the trigger element itself (bound with `bind:this`), for a trigger with no id, in a portal or a shadow root; it wins over `triggerId` and behaves the same (tasks.md P85-T10). The Svelte `index.md` now documents `triggerId` too.
- **Added:** `DropdownMenu` `menuLabel`, the menu's own name when it differs from the button's (a trigger showing "English" is labelled "Language: English", WCAG 2.5.3, and the menu "Language"). **Changed:** Tab and Shift+Tab on a menu item close the menu, and focus goes on from the button to the control after it or before it, as the APG menu button does; before, Tab left the menu open. Browser tests in every engine (the Roadmaps tracker; tasks.md P87-T16).
- **Added:** `TextAreaInput` `autoResize`: the field grows and shrinks with its text, through CSS `field-sizing: content` where the browser has it and a fitted height otherwise (refitted on each change and when the width changes; `rows` is the floor). `data-auto-resize` is set for CSS. Browser tests in every engine cover pasting lines, deleting back to one row and a narrower field, on both paths (the Roadmaps tracker; tasks.md P87-T16).
- **Changed:** `SearchInput`: Escape clears text that is there in every browser, fires `input`, and stops there so a parent `<dialog>` stays open; a second Escape on the empty field closes it. Natively, Firefox did not clear, and a modal dialog could close on the first Escape with the text still in it (the Roadmaps tracker, 2026-12-16; a browser test in all engines).
- **Docs:** `InsetText` says, and a test checks, that `role={undefined}` removes its note role (tasks.md P85-T26).
- **Docs:** `Field`'s examples connect each label to its control: the comment and `index.md` gave controls literal ids, so the label named nothing and a click focused nothing (the Roadmaps tracker). The control now takes `id`, `aria-describedby` and `aria-invalid` from the `children` snippet; the props table lists `requiredText`, `optionalText`, `errorPrefix`, `errorPosition`, `describedBy` and `as`, and no longer promises an asterisk or `role="alert"`. `browser-tests/field-examples.browser.ts` renders the comment's examples and checks them.

## 0.19.0 — 2026-12-16

- **Added (the Roadmaps audit, 2026-12-16):** `CharacterCounter` `threshold` (silent below it, `data-below-threshold`) and `format` (your words, given the `measureText` shape); an unchanged count starts no timer.
- **Changed (the Roadmaps audit, 2026-12-16):** `Field` adds no `" *"` to a required label; pass `requiredText` ("(required)") or `optionalText` ("(optional)"), your own words read with the label, in `field-required` and `field-optional` spans. `data-required` is still set.
- **Added:** `Field` `as="fieldset"`: a `<fieldset>` with a `<legend>` for a group of controls, described as a whole.
- **Fixed (themes):** the themes style `.field-label`, `.field-description` and `.field-error` (and the record editor's label, hint and error) as they style `.label`, `.hint` and `.error-message`.
- **Added (the Roadmaps audit, 2026-12-16):** `AlertDialog` `headingLevel`, `dismissible`, `initialFocus` and `returnFocus`, and an open popup inside takes its first Escape; `Dialog` `initialFocus` and `returnFocus`; `TimeoutDialog` `dismissible`.
- **Fixed:** modal dialogs move focus in where `showModal` is missing, skip hidden, inert and closed-details content when choosing it, and return focus to an opener re-rendered while open by finding it again by id.
- **Fixed:** `TimeoutDialog` renders no empty `aria-label`, warns when it has no name, and spreads rest props last.
- **Fixed:** `ContentsNav` no longer throws on a fragment with a malformed escape (`#100%`); `CurrencyInput` rewrites a readable amount when `locale` changes.
- **Fixed (the Roadmaps audit, 2026-12-16):** `MenuGroup`'s heading showed twice under every theme: the themes now style `.menu-group-heading` and draw `::before` only for a group without it.
- **Fixed:** `Splitter` with `unitSize` wrote `--splitter-position` as a percentage (`280%` for 280 px); it is now `value * unitSize` px, set on attach and whenever the value changes from outside.
- **Fixed:** `DropdownMenu` no longer clicks an `aria-disabled` item on Enter or Space, skips disabled, hidden, inert and nested-submenu items, handles a menu whose items are all unavailable, and gains APG type-ahead. `Menu` skips hidden and inert items too.
- **Added:** `Expander` `region` (default true; false drops the labelled region when the content names itself) and the `.expander-trigger` and `.expander-content` sub-classes.
- **Fixed (themes):** a hover rule that skipped `:disabled` now skips `[aria-disabled="true"]` too, so a focusable disabled button keeps its colour; `bin/check-theme` rule 26 keeps it.
- **Added:** `measureText` and `textLength` (also `@lilydesignsystem/svelte-headless/text-length`): one count, with its limit, remaining and over, for a field's validator and its `CharacterCounter`; grapheme clusters by default, optional trimming, `codepoint` or `utf16` units; a bad limit throws (tasks.md P85-T31).
- **Added:** `Expander` `trigger` (the button's content in place of `label`) and `actions` (controls beside the button in `.expander-actions`, never inside it), for a disclosure whose summary is more than a label (tasks.md P85-T7).
- **Added:** `DropdownMenu` `initialFocus` (`"checked"` or `"first"`), `triggerAttributes` and `popupAttributes`. **Fixed:** an ArrowDown opening now passes the trigger as `showPopover({ source })`, so CSS anchor positioning puts the popup under the button, as a click does, not at the top left (tasks.md P85-T8).
- **Changed:** the per-component subpath exports are one `"./*"` pattern instead of an entry per component: the same imports (`@lilydesignsystem/svelte-headless/Button`), with package.json 2 kB instead of 123 kB. Internal modules still resolve to no file (tasks.md P87-T6).
- **Added:** `Splitter` `unitSize`: pixels per unit, for a drag relative to where it was pressed (no jump inside the hit area); with 1 the value is in CSS pixels, as a sidebar width needs. Without it, dragging is unchanged (tasks.md P85-T9).
- **Added:** `Button` `disabledFocusable`, a modifier of `disabled`: a disabled button stays focusable, with `aria-disabled="true"` instead of the native `disabled`, and a click, Enter, Space or a form's implicit submission does nothing; without `disabled` it changes nothing (tasks.md P85-T15).
- **Added:** `AlertDialog` sub-classes `alert-dialog-content`, `alert-dialog-title` and `alert-dialog-description`, so consumer CSS need not select its bare `div`, `p` and `strong` (tasks.md P85-T26).
- **Changed:** `label` is optional on the 37 inputs and selects that still required it (`SearchInput`, `Select`, `EmailInput`, `DateInput`, `TextAreaInput` and the rest), as P85-T6 did for `TextInput`: a visible `<label for>`, a wrapping `<label>` or `aria-labelledby` names the field, an empty `label` renders no `aria-label` that would override the visible text, and the missing-name warning counts the element's `labels` (tasks.md P85-T24).
- **Added (clinical safety):** `entryCount` on `AllergyRecordList` and `MedicationRecordList`. A list that said none were known beside an entry showed the conflict only after hydration, so server HTML, a printed ward summary or a page whose script failed said "none known" above an allergy. Given the count, the server render shows `conflictLabel` and `data-status="conflict"` at once; the page check stays for entries the count leaves out (HC-C17, tasks.md P86-T8).
- **Added:** a subpath export per component, `import Dialog from "@lilydesignsystem/svelte-headless/Dialog"`, with its types, plus `/clinical-format` and `/ips-sections`. `build.mjs` writes the map, one explicit entry each, so no internal file is an import path; from 1.0 it is contract (tasks.md P87-T6).
- **Fixed:** `AccordionCheckbox`, `Coachmark`, `GovernmentBanner` and `PopconfirmDialog` made their ids with `Math.random()` or `crypto.randomUUID()`, so the server and the browser gave different ids and `aria-controls`, `aria-labelledby` and `aria-describedby` pointed at nothing after hydration. They use `$props.id()` now, and the server-render suite renders every component twice and requires the same ids, each once (tasks.md P87-T8).
- **Added:** `Field` takes `errorPrefix` (your "Error:" or "Gwall:", in a `field-error-prefix` span the reference themes hide visually, read with the error), `errorPosition` (`"before"` puts the error between the hint and the control) and `describedBy` (ids from outside the field, such as a character counter). The label, description and error have the hooks `field-label`, `field-description` and `field-error`, and the root `data-invalid` while an error shows. Asked for by the Roadmaps bilingual form review (P86-T10).
- **Breaking (types):** every component's props are typed against its element: its own props plus `svelte/elements` attributes (`SvelteHTMLElements["button"]` and so on, without the names it declares itself), in place of `[key: string]: unknown`. A misspelt or wrongly typed attribute is now a type error. It found 13 stories passing a `label` that `Code`, `Mark`, the table parts and the tool-call parts never had (rendered as an invalid `label` attribute), a test passing `tabindex` as a string, and the examples app doing the same (P87-T2).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).
- **Breaking:** the root's `class` is `{["slug", className]}`, so with no `class` passed it is `"button"`, not `"button "` with a trailing space. A selector or test that matched the trailing space (`[class="button "]`) needs updating; `.button`, `[class$="button"]` and the themes are unaffected (P87-T3).

## 0.18.0 — 2026-12-15

- **Fixed:** `CodeBlock` puts nothing of its own between `<pre>` and its children. A `<pre>` keeps whitespace, so the template's newline and indent showed as a 4-space indent and a trailing blank line in every code block (reported 2026-12-15 against 0.13.1).
- **Fixed:** `TimeoutDialog`'s `open` is bindable and goes back to false whenever the dialog closes itself (Escape, `<form method="dialog">`, `close()`), then `onclose` runs. Before, Escape left `open` true, so the next session warning, which sets it true again, never opened (tasks.md P86-T3).
- **Changed:** `Field` passes `{ id, describedBy, invalid }` to its `children` snippet, so the control can take the label's id, `aria-describedby` and `aria-invalid`; a snippet with no parameter still works. The error paragraph is no longer `role="alert"`: several fields failing at once each interrupted the screen reader; the `error-summary` announces on submit (tasks.md P86-T3).
- **Changed:** the build uses its own pinned `@sveltejs/package`, `svelte2tsx` and `typescript` devDependencies instead of fetching them with `npx --yes`, so it builds offline (tasks.md P86-T4).

## 0.17.0 — 2026-12-15 (behaviour changes; published under `latest`)

- **Added:** `Splitter` drags with a pointer (capture, cancel and lost capture handled, listeners only while dragging), takes `step`, and reports the settled value once per moving key press and once per drag through `onCommit` (tasks.md P85-T9).
- **Added:** `DropdownMenu` opens as the APG menu button does: Enter, Space and ArrowDown on the trigger open it on the checked item or the first, ArrowUp on the last, and a pointer opening focuses the menu itself (tasks.md P85-T8). Its trigger takes custom content, and the trigger and menu carry the `dropdown-menu-trigger` and `dropdown-menu-popup` hooks for anchor positioning.
- **Changed:** a pointer click on a `DropdownMenu` trigger now focuses the menu, not its first item; the arrow keys then move to an item (tasks.md P85-T8).
- **Added:** `Collapsible`'s summary can be markup (a heading, chevron and state badge), and `Expander` takes `focusOnOpen`; closing an `Expander` with focus inside returns focus to its button (tasks.md P85-T7).
- **Fixed:** a collapsed `Expander` no longer points `aria-controls` at a region that is not in the page (tasks.md P85-T7).
- **Added:** `Alert` takes `headingLevel` (1 to 6), rendering its heading as a real heading with class `alert-heading`, and an `actions` slot after the message in `alert-actions`, for a first-load panel that needs a page heading and a warning with a retry button (tasks.md P85-T7).
- **Fixed:** `RadioInput`, `CheckboxInput`, `TextInput`, `Form` and `Table` take their name from a visible `<label for>`, a wrapping `<label>`, a heading (`aria-labelledby`) or a `<caption>`: `label` is optional and an empty one renders no `aria-label`, so it never overrides visible text; `CheckboxInput` no longer warns when a `<label for>` names it (tasks.md P85-T6).
- **Added:** `Alert`, `Notification` and `Toast` take `live={null}`: the role stays and no `aria-live` is rendered, so a modal manager can hide the region (tasks.md P85-T5).
- **Fixed:** an empty `Alert` has no whitespace, so a note added to it later is announced (tasks.md P85-T5).
- **Breaking:** `Badge` is a live region only when asked (tasks.md P85-T5). With `live` it renders `role="status"`; without it, a static badge has no role, or `role="img"` when a `label` names it (`aria-label` is not allowed on a plain `<span>`). A badge whose content changes, such as an unread count, needs `live` to stay announced; a list of static tags is no longer one live region per tag.
- **Fixed:** `dialog` stays open when its accessible name or any other attribute changes; a modal renders no `open` attribute (tasks.md P85-T19, from the Roadmaps integration).
- **Fixed:** `dialog`, `alert-dialog`, `drawer`, `file-dialog`, `lightbox-dialog`, `sheet` and `slide-out-drawer` ignore a late `close` event from a dialog already taken out of the page, so it cannot dismiss the dialog opened in its place; closing a dialog beneath another one leaves focus in the dialog on top.
- **Added:** `dialog` takes `dismissible` (default true): when false, Escape and the native cancel request leave it open for a mandatory action. `label` is optional when `aria-labelledby` names the dialog from a visible heading; an empty `label` renders no `aria-label`.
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
- **Fixed:** `currency-input` with a `locale` removed a grouping separator wherever it was, so "12,50" in en-GB (or "12.50" in de-DE) was read as 1250. It is now refused (`not-a-number`); grouping is read only where the locale puts it (tasks.md P65-T1).
- **Behaviour change:** a value set from outside is now written with the locale's decimal mark and digits ("12,5" in de-DE), not as `String(value)`, which appending a digit turned into another amount.
- **Fixed:** the locale's own digits (Arabic, Persian, Bengali, Thai and others) and direction marks are read.

## 0.15.0 — 2026-12-01 (behaviour changes; published under `next`)

- **Behaviour change:** `currency-input` takes an optional `locale` and reads the typed text with that locale's separators ("12,50" in fr-FR is 12.5, "1 234,5" is 1234.5), refusing decimals the currency does not have (JPY). Text that cannot be read now stays on screen as typed, gives no value and sets `data-amount-invalid` ("not-a-number" or "decimals"), where it used to be emptied (tasks.md P54-T2). The reading is `readCurrencyText` in the new `amount-text` module.
- **Fixed:** `government-banner` opens and closes itself, as in the other catalogs (P54-T1).
- **Fixed:** the IPS section steps aside above a record list in conflict, so it never prints none known above an entry (P50-T29).
- **Fixed:** `TabBar`'s arrow keys follow the page direction and orientation (tasks.md P50-T25): in right-to-left ArrowLeft moves to the next tab, a tab bar with `aria-orientation="vertical"` moves on ArrowDown and ArrowUp, and a disabled tab is passed over. The keys come from the shared `attachTabs` in `widget-keys`.

## 0.14.0 — 2026-11-25 (behaviour changes; published under `next`)

- **Behaviour change:** a record list never says none are known beside an entry (HC-C17; it did since 0.9.0): the entry stays, and `conflictLabel`, your words for the conflict, replaces the status words as the item and the name; without it the status words go. `data-status` is then `conflict`. A refuted entry, or one entered in error, does not count.
- **Fixed:** `decision-support-card` never submits the reason chosen for another alert (HC-C15; it did since 0.9.0); `cardId` names the alert.
- **Fixed:** a label with no letter or number is not words, so a blank `statusLabel` no longer shows a result without its warning (HC-C14; it did since 0.9.0).
- **Fixed:** `formatPartialDate` keeps the Gregorian calendar, and names the era, for a year or a month that falls in two of the locale's (HC-F9; it did not since 0.11.0).
- **Behaviour change:** `observation-view` shows only the words of an `entered-in-error` result; `showWithdrawn`, for an authorised history view, adds its former value struck through. A result that is not final and has no `statusLabel` shows no value. A withheld or withdrawn result renders no flag, range, meter or `data-interpretation`. `registered` and `unknown` are new.
- **Type change:** `statusLabel` is required for any `status` but `final`.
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
- **Fixed:** `range-fieldset` keeps its values through a form reset.
- Other changes in this range, including the 2026-11-20 backlog batch, are recorded in the root
  [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).

## 0.11.0 — 2026-11-18 (breaking)

- **Breaking:** the 164 national personal identifier components (an `-input` and a `-view` for each of 82 identifier
  types) move to their own package, `@lilydesignsystem/svelte-headless-identifiers`. They are removed, not re-exported; this package now has the 473 other
  catalog components.
- **Migration:** install `@lilydesignsystem/svelte-headless-identifiers` and import the identifier components from it; their props, class hooks and behaviour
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

## 0.6.2 — 2026-11-03

- Fixed: the published barrel now exports every component in the catalog (recent components were missing). Dependencies updated within range (Svelte 5.57.3).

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

- `ContentsNav` gains scrollspy (`spy`): the link of the section in view gets `aria-current` and `data-active`. Props `spy`, `offset`, `root`, `current`, bindable `active`, `onActiveChange`.
- `ContentsLink` gains `count` and `countLabel`: a visible, localised count inside the link, with `data-count` (and `data-complete` at 0). The Svelte `ContentsLink` is now a real `<a>` (it was a placeholder `<div>`).

## Unreleased — 2026-10-11 (labels and contracts)

`PinInputDiv` takes `digitLabel` and no longer names its boxes in English; `FiveStarRatingPicker` takes `starLabel`; `FiveFaceRatingPicker` / `FiveFaceRatingView` default their labels to the numbers. `Tag` is not a live region unless `live` is set. The form-reset fixes listed above now also reach `components/`, which the build publishes. See the repository CHANGELOG (2026-10-11).

## Unreleased — 2026-10-11

Fixed: `FiveStarRatingPicker`, `FiveFaceRatingPicker`, `NetPromoterScorePicker` and `PinInputDiv` restore their initial value when their `<form>` is reset (one tick after `reset`, unless it is
cancelled); before, a reset changed the inputs without telling the component, so its value disagreed with what the
form showed or submitted. `PinInputDiv` also now shows its initial `value` instead of overwriting it with an empty string on mount.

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
`*-helpers` catalog's icon-button-triggered pickers depending on them
instead of hand-rolling equivalent markup/keyboard logic.** Both
components had zero consumers elsewhere in this 491-component catalog
(confirmed by search before changing either), so these are pure
additions with no risk to an existing consumer — full suite (4917
tests) still green.

- `IconButton` gains `baseClass` (default `"icon-button"`, unchanged)
  — a consumer whose own contract requires an exact class (no extra
  `icon-button` token) sets `baseClass` instead of layering `class` on
  top of it — and a bindable `ref` exposing the rendered `<button>` so
  a consumer can call `.focus()` on it.
- `Listbox` gains `baseClass` (default `"listbox"`, unchanged, same
  reasoning as `IconButton`'s) and `as` (default `"div"`, unchanged —
  a consumer needing e.g. a `<ul>` root sets `as="ul"`), plus an opt-in
  `navigation="active-descendant"` mode (default remains
  `"roving-focus"`, byte-for-byte unchanged behaviour): the root holds
  real focus and tracks a virtual cursor (`aria-activedescendant`,
  bindable `activeIndex`) rather than moving DOM focus between
  options, plus `clamp` (vs. wrap), `typeahead`, `pageSize` paging,
  and `onActivate`/`onEscape`/`onTabOut` callbacks — the full
  WAI-ARIA APG listbox keyboard contract the picker helpers already
  implement by hand. A bindable `ref` prop exposes the rendered root
  so a consumer can call `.focus()` on it.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-svelte-headless` → `@lilydesignsystem/svelte-headless`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-svelte-headless`'s last published version (`0.1.0`);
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
- `description` says "Targets WCAG 2.2 AAA." — the previous
  "WCAG 2.2 AAA compliant" claimed a conformance no audit supports.
- `author` names the maintainer rather than a bare email address.

Also as of this release, 0.2.0 is marked deprecated on npm (it
declared a `main` that was never built; see 0.3.0's notes).

## 0.3.0 — 2026-08-23

### Fixed

- **The package had no entry point.** `package.json` declared
  `"main": "index.js"` and no such file was ever built or shipped, so
  every `import … from "@lilydesignsystem/svelte-headless"` failed at
  resolution. 0.2.0 is broken on npm for this reason. The package now
  builds a real `dist/` with svelte-package and points `main`/`types`/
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

### Also fixed

- `ProgressCircle`'s tests queried `getByRole("Progress")`, which is not a
  valid ARIA role and never matched; the component correctly renders
  `role="progressbar"`. Those four tests had been failing, in both the
  `components/` and `src/lib/components/` mirrors.

All 4906 tests pass; 8 were failing before.
