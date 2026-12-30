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

- **Fixed:** `progress-circle` drew as empty at every value in the reference themes. It now sets `--progress` (0–100, how far through its range), which they draw; a `style` you pass is kept (in Angular, on the host element).

- **Fixed:** a themed `dial` looked the same at every value. It now sets `--dial-value` (0–100, its position within the range), which the reference themes draw; a `style` you pass is kept (in Angular, on the host element).

## 0.23.2 — 2026-12-29

- The code is unchanged from 0.23.1. Released straight to npm `latest`.

## 0.23.1 — 2026-12-29

- **Fixed:** disabling a `lily-file-upload` also disables its input, clears the drag indicator and ignores late file selections.

## 0.23.0 — 2026-12-28

- **Fixed:** `lily-file-upload` with `drop-zone` has `data-drop-zone` on its root, as the other catalogs set it (tasks.md P96-T76).
- **Fixed:** `lily-section-link` without `href` links to `#top`; before, the `<a>` had no `href`, so the keyboard could not reach it (tasks.md P96-T76).
- **Fixed:** `name` and `form` on `lily-pin-input-div` and `lily-editable` now put the code, or the value shown, in the form, and a reset restores it (tasks.md P103-T8).

## 0.22.0 — 2026-12-27

- **Fixed** nested navigation now skips unavailable controls, returns focus to the current opener after a render and keeps its path when a listener edits the reported values.
- **Fixed:** `name` and `form` on `lily-input-with-mask`, `lily-mentions-input`, `lily-password-input-or-text-input-div`, `lily-text-area-input-with-character-counter` and `lily-text-input-with-search` now reach the inner control, so a form submits what was typed (tasks.md P96-T58).

## 0.21.0 — 2026-12-27

- **Fixed:** Field descriptions and error state reach the control. Scroller video previews accept localized descriptions and respect the requested preload setting, including `none`. The default remains `auto`.
- **Fixed:** `lily-byline` had no sub-classes. The authors are now in `.byline-authors`, and children marked `slot="published"` or `slot="updated"` in `.byline-published` and `.byline-updated`, as in the other catalogs (tasks.md P96-T76).
- **Fixed:** `aria-describedby`, `aria-invalid` and `aria-errormessage` set on an element after it was shown, as validation does, never reached the input, select, textarea, button or fieldset inside; only the values present at first were copied. They are followed now, beside any words a `lily-field` adds. `lily-date-field`, `lily-signature-pad` and `lily-alert-dialog` read your `aria-describedby` after their own description instead of replacing it (tasks.md P96-T30).
- **Fixed:** `aria-describedby`, `aria-invalid` and `aria-errormessage` written on a composite (`lily-autosuggest`, `lily-editable`, `lily-tree-select` and nine more) stayed on the wrapper, where nothing reads them. They now go on the control inside, after any id the control already has, and follow a change (tasks.md P96-T30).
- **Fixed:** `lily-field` around a composite (`lily-combobox`, `lily-select-with-extras`, `lily-tree-select` and eight more)
  gave its id to the composite's host, so the inner control had no label, description or error state unless both elements
  had the same `input-id`. Field now passes its id to the composite's `input-id`, and uses the composite's own when it
  has one.
- **Fixed:** without `showModal()`, a modal inside a shadow root now makes the page around it inert, which it did not.
  A modal nested in another also stays usable when it opened before the one holding it (tasks.md P96-T54).
- **Fixed:** `ContextMenu` lost focus to the page in Firefox after a right-click: the menu is shown again after that
  click's release, and then had nothing to give focus back to on Escape, a chosen item or Tab. With every item disabled, the
  menu itself now takes focus (tasks.md P85-T17).
- **Fixed:** `lily-select-with-extras` and `lily-multi-select-with-extras` give their `<select>` the host's `name` and `form`; a posted form left the choice out. A `name` you set on the `<select>` yourself stays (tasks.md P96-T76).
- **Fixed:** `lily-newsletter-signup` with `method="post"` names its email field `email`; before, the address was left out of the form. The field also has `newsletter-signup-input`. `lily-feature-photo` classes its image, caption and credit; `lily-info-state` wraps its illustration (and children marked `data-slot="action"`) in the wrappers themes style; `government-banner-headline` is on the header text (tasks.md P96-T76).
- **Added:** `Expander` takes `slot="trigger"` (the button's content in place of the label), `slot="actions"` (controls beside the button, never inside it, in `.expander-actions`) and `region` (off when the content names itself), as in Svelte and React (tasks.md P96-T75).
- **Fixed:** `Expander` renders its stable sub-classes, `expander-trigger` on the button and `expander-content` on the content, so a theme's rules reach them (tasks.md P96-T75).
- **Fixed:** `SearchInput`: Escape now clears text that is there in every browser, and stops there so a dialog or popup around the field stays open; on an empty field it passes through. In WebKit the first Escape closed a modal dialog and kept the text (tasks.md P96-T60).
- **Fixed (accessibility):** in Safari, which does not focus a button it is clicked on, closing a dialog or drawer opened by a click gave focus to nothing; it now goes back to the button (WCAG 2.4.3; tasks.md P85-T38).
- **Fixed (accessibility):** `lily-inset-text` overwrote a `role` you wrote with `note`. Yours is kept now; `role="none"` where the text is not a note (tasks.md P85-T26).
- **Fixed:** `CurrencyInput`: a new `locale` left the text as it was, so "12,50" typed in French was read as 1250 at the next edit in English. A readable amount is now written for the new locale; text that cannot be read stays (tasks.md P98-T16).

## 0.20.0 — 2026-12-24

- **Fixed (accessibility):** `NavigationMenu` in overflow mode: when the row widens and the focused More button goes, the first link it held takes focus. Focus was lost to the page (WCAG 2.4.3; tasks.md P98-T9).
- **Fixed (privacy):** `body-map` copied the text of its `disabled` attribute to the `<fieldset>` inside. It now sets only whether the fieldset is disabled, so no value written there by mistake is repeated (`phi-attributes.tsv`).
- **Added:** `lily-tag-input-div` takes two properties: `parse`, which splits text into tags for Enter and paste and keeps only the rejected ones in the field, and `inputAttributes`, more attributes for the field (tasks.md P85-T9).
- **Added:** `lily-tooltip` takes a `trigger` property, the element itself, for one with no id, in a portal or a shadow root (tasks.md P85-T10). `lily-splitter` takes `unit-size`, pixels per unit, for a drag relative to where it was pressed. `lily-clipboard-copy-button` takes `copy` (the text at click time), `fallback` (an element whose text is selected when the copy fails) as properties and `duration` as an attribute; a second copy starts the time again (tasks.md P85-T9).
- **Added:** `DropdownMenu` takes `menu-label`, `initial-focus` and the properties `triggerAttributes` and `popupAttributes`: a menu name apart from the button's, opening on the first item though a later choice is checked, and more attributes for the trigger and the popup. An ArrowDown opening passes the trigger as the popover's source, so CSS anchor positioning places it under the button (tasks.md P85-T8, P87-T16).
- **Added:** `TextAreaInput` takes `auto-resize`, off by default: the field grows and shrinks with its text, never below `rows` (tasks.md P87-T16).
- **Added:** `Dialog` and `AlertDialog` take the properties `initialFocus` and `returnFocus`, for where focus goes on opening and on closing: an element, or a function that finds one. `Dialog` and `Drawer` take `close-on-backdrop`, off by default: a click on the backdrop closes them, and a text selection dragged out does not. `AlertDialog` takes `heading-level`, which makes its title a heading, and `dismissible="false"`, for a decision that needs one of its buttons; its parts have the classes `alert-dialog-content`, `alert-dialog-title` and `alert-dialog-description` (tasks.md P85-T16). `AlertDialog` also answers the Escape key itself, as `Dialog` does, and leaves the first Escape to a popup open inside it.
- **Changed (accessibility):** visible text can name every input and group, as in Svelte. An empty `label` renders no `aria-label` on 66 elements. `input-id` (for a `<label for>`) and `labelled-by` name the control inside `lily-autosuggest`, `lily-cascader`, `lily-combobox`, `lily-editable`, `lily-input-with-mask`, `lily-mentions-input`, `lily-multi-select-with-extras`, `lily-password-input-or-text-input-div`, `lily-select-with-extras`, `lily-text-area-input-with-character-counter` and `lily-tree-select`; `labelled-by` names `lily-wheel-picker`. The fields inside `lily-tag-input-div` and `lily-pin-input-div` take the group's name (WCAG 2.5.3, 4.1.2; tasks.md P85-T24).
- **Added:** `measureText` and `textLength`: one count, with its limit, what remains and whether it is over, for a field's validator and its `CharacterCounter`. It counts what a person sees as one character (an emoji with a skin tone is one); `unit: "utf16"` matches a native `maxlength` (tasks.md P85-T31).
- **Added:** `CharacterCounter` takes `threshold` (silent below it, with `data-below-threshold`) and the `format` property (your words, such as "12 characters left"), as in Svelte. A count that has not changed starts no timer.
- **Fixed:** in `DropdownMenu` and `ContextMenu`, Enter or Space on a disabled item (`aria-disabled="true"`) ran its action. It no longer does, and nor does it in `Menu`, `MenuBar` or a tree. The arrow keys skip disabled, hidden and inert items, Tab closes the menu and goes on from what opened it, and a letter moves to the next item that starts with it (tasks.md P87-T16, as Svelte).
- **Fixed:** closing two modals at once, as when "Discard changes" closes a confirmation and the form beneath it, gives focus back to the button that opened the form. Focus was lost to the page (WCAG 2.4.3; tasks.md P85-T34).
- **Changed (accessibility):** `Field` follows Svelte's contract (tasks.md P86-T3, P86-T10). The error is no longer `role="alert"`: several fields failing at once each interrupted the screen reader; the control names the error, and the `error-summary` announces on submit. **Check that each field's `input-id` is the id of its control**: that is what links the label and the error. **`required` no longer adds an asterisk:** give `required-text` (and `optional-text`) your own words, read with the label. New: `error-prefix`, `error-position`, `described-by`; the classes `field-label`, `field-description` and `field-error`; and `data-invalid` while an error is shown.

## 0.19.0 — 2026-12-16

- **Added:** `Splitter` drags with a pointer (capture, cancel and lost capture handled, listeners only while dragging), takes a `step` attribute, and reports the settled value once per moving key press and once per drag through a `splitter-commit` event (tasks.md P85-T9).
- **Added:** `DropdownMenu` opens as the APG menu button does: Enter, Space and ArrowDown on the trigger open it on the checked item or the first, ArrowUp on the last, and a pointer opening focuses the menu itself (tasks.md P85-T8). Its trigger takes custom content, and the trigger and menu carry the `dropdown-menu-trigger` and `dropdown-menu-popup` hooks for anchor positioning.
- **Changed:** a pointer click on a `DropdownMenu` trigger now focuses the menu, not its first item; the arrow keys then move to an item (tasks.md P85-T8).
- **Added:** `lily-expander` takes `focus-on-open`; closing an `Expander` with focus inside returns focus to its button (tasks.md P85-T7).
- **Added:** `Alert` takes `headingLevel` (1 to 6), rendering its heading as a real heading with class `alert-heading`, and an `actions` slot after the message in `alert-actions`, for a first-load panel that needs a page heading and a warning with a retry button (tasks.md P85-T7).
- **Fixed:** `RadioInput`, `CheckboxInput`, `TextInput`, `Form` and `Table` take their name from a visible `<label for>`, a wrapping `<label>`, a heading (`aria-labelledby`) or a `<caption>`: `label` is optional and an empty one renders no `aria-label`, so it never overrides visible text; `CheckboxInput` no longer warns when a `<label for>` names it (tasks.md P85-T6).
- **Added:** `Alert`, `Notification` and `Toast` take `live="none"`: the role stays and no `aria-live` is rendered, so a modal manager can hide the region (tasks.md P85-T5).
- **Breaking:** `Badge` is a live region only when asked (tasks.md P85-T5). With `live` it renders `role="status"`; without it, a static badge has no role, or `role="img"` when a `label` names it (`aria-label` is not allowed on a plain `<span>`). A badge whose content changes, such as an unread count, needs `live` to stay announced; a list of static tags is no longer one live region per tag.
- **Fixed:** closing a dialog beneath another one leaves focus in the dialog on top (every overlay on `ModalDialogState`; tasks.md P85-T20).
- **Added:** `lily-dialog` takes `dismissible="false"`: Escape and the native cancel request leave it open. An empty `label` renders no `aria-label`, so `aria-labelledby` can name it from a visible heading.
- **Breaking (renamed):** `editable-form` is now `inline-edit-form` (`EditableForm` → `InlineEditForm`, class `inline-edit-form`), tasks.md P84-T4. There is no alias: rename the old name in your code.
- **Fixed:** `inline-edit-form` no longer cancels on an Escape that a widget inside it has already handled (`event.defaultPrevented`), such as a combobox closing its list.
- **Added:** `live` and `atomic` attributes on every component with a live region (`alert`, `banner`, `beach-ball`, `file-upload`, `loading`, `medical-banner`, `newsletter-signup`, `notification`, `progress-spinner`, `scroller`, `sonner`, `streaming-text`, `super-banner`, `timer-button`, `toast` and `validation-list`), applied when the region is built and again when either changes. A `live` value other than `polite`, `assertive` or `off` keeps the default. Defaults are unchanged.
- **Added:** `banner` takes a `label` attribute, its `aria-label`, so its region is a named landmark.
- **Added:** `collection-list-item` takes `whole-item-link`: with `href`, the heading link carries `data-lily-item-link`, so the themes' "Whole-item link" section makes the whole item its target (tasks.md P83-T1).

## 0.18.0 — 2026-12-10 (behaviour changes; published under `next`)

- **Fixed:** `currency-input`'s `min` and `max` constrained nothing. An amount beyond one now sets `data-amount-out-of-range`, and with the new `min-error` / `max-error` attributes the form does not submit; the value is kept, never clamped (tasks.md P65-T18).
- New: nest navigation, `nest-nav`, `nest-list`, `nest-list-item`, `nest-button` and `nest-back-button`: one level of a hierarchy shown at a time, with a way back and focus following the level (experimental; tasks.md Phase 66).
- **Fixed:** a disabled `quantity-input-div` with one unit still submitted `{name}-unit`: the hidden field was not disabled (tasks.md P65-T7).
- **Fixed:** `currency-input` with a `locale` removed a grouping separator wherever it was, so "12,50" in en-GB (or "12.50" in de-DE) was read as 1250. It is now refused (`not-a-number`); grouping is read only where the locale puts it (tasks.md P65-T1).
- **Behaviour change:** a value set from outside is now written with the locale's decimal mark and digits ("12,5" in de-DE), not as `String(value)`, which appending a digit turned into another amount.
- **Fixed:** the locale's own digits (Arabic, Persian, Bengali, Thai and others) and direction marks are read.

## 0.17.0 — 2026-12-01 (behaviour changes; published under `next`)

- **Behaviour change:** `currency-input` takes an optional `locale` and reads the typed text with that locale's separators ("12,50" in fr-FR is 12.5, "1 234,5" is 1234.5), refusing decimals the currency does not have (JPY). Text that cannot be read now stays on screen as typed, gives no value and sets `data-amount-invalid` ("not-a-number" or "decimals"), where `value` used to return `NaN` (tasks.md P54-T2). The reading is `readCurrencyText` in the new `amount-text` module.
- **Fixed:** `TabBar`'s arrow keys swap in right-to-left, move on Up and Down when `aria-orientation` is vertical, and pass over a disabled tab; the keys come from the shared `attachTabs` (tasks.md P50-T25).
- **Fixed:** every element shows a change to its attributes after it is connected (P50-T28).
- **Fixed:** the IPS section steps aside above a record list in conflict, so it never prints none known above an entry (P50-T29).

## 0.16.0 — 2026-11-25 (behaviour changes; published under `next`)

- **Behaviour change:** `observation-view` shows only the words of an `entered-in-error` result; `showWithdrawn`, for an authorised history view, adds its former value struck through. A result that is not final and has no `statusLabel` shows no value. A withheld or withdrawn result renders no flag, range, meter or `data-interpretation`. `registered` and `unknown` are new.
- **Behaviour change:** `ageParts` refuses a year, a year and month, a time with no offset, an offset beyond 14:00 and an impossible date, and gives whole days or longer for a date with no time. A value finer than 20 decimal places is refused, not shown as 0. `formatProportion` adds no digits to a percent. No formatter error holds the value it was given.
- **Added:** `precision` on the quantity and range formatters, for a result's recorded precision; durations accept `,` as the decimal sign.
- **Behaviour change:** invalid input throws instead of being clamped or defaulted: an empty section key, id or id prefix, or a missing required heading, in `international-patient-summary` (`IpsSectionsError`); a malformed `end` or `maxWidth` in `middle-truncation` (`TruncateMiddleError`); an index, centre or page size out of range in `wheel-picker` (`WheelPickerError`).
- **Fixed:** `age-view`, `duration-view` and `date-time-view` no longer leave what they were given on the host element.
- The licence expression offers CC-BY-SA-4.0 where it offered CC-BY-NC-SA-4.0.

## 0.14.0 — 2026-11-21

- **Added:** `whole-card-link` on `lily-card`: with `href`, the heading link carries `data-lily-card-link`, so the themes' shared "Whole-card link"
  section makes the whole card its target and draws its focus ring round the card.
- **Added:** `statistic` takes a `change` (with `trend`: up, down or flat, as `data-trend`) and an "as of" time
  (`asOf` with `asOfLabel`, rendered as a `<time>`); it draws no arrow, and every word is yours.
- **Added:** `observation-view` takes `meterValue`, `meterMin` and `meterMax` (with optional `meterLow`, `meterHigh` and
  `meterOptimum`) and draws an `aria-hidden` native `<meter>`; the value, range and flag stay the text.
- **Fixed:** `tool-bar` uses the shared toolbar keys.
- Other changes in this range, including the 2026-11-20 backlog batch, are recorded in the root
  [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).

## 0.13.0 — 2026-11-18

- **Changed:** an `id` given to an input component (`lily-text-input`, `lily-email-input`, `lily-select` and the other
  components that render one labelable control) moves to that control instead of being copied, so there is one element
  with the id and a `<label for>` or `aria-labelledby` reaches the control. Code that looked the custom element up by
  that id now finds the control (P38-T3).
- **Fixed:** `lily-field` labels the control inside an input component: its generated id, or the component's own, goes
  on the inner `<input>` or `<select>`, so `input.labels` has one entry. Before, the label pointed at the custom element,
  which cannot be labelled, and labelled nothing.

## 0.12.0 — 2026-11-18 (breaking)

- **Breaking:** the 164 national personal identifier components (an `-input` and a `-view` for each of 82 identifier
  types) move to their own package, `@lilydesignsystem/web-components-headless-identifiers`. They are removed, not re-exported; this package now has the 473 other
  catalog components.
- **Migration:** install `@lilydesignsystem/web-components-headless-identifiers` and import the identifier components from it; their props, class hooks and behaviour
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
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.
