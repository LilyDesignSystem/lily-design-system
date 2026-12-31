# Changelog — @lilydesignsystem/svelte-record-editor

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

- **Changed:** no more `use:` actions, which Svelte 5.62 deprecates. Behaviour and the `svelte` peer, `^5.29.0`, are unchanged (tasks.md P99-T14).

## 0.4.0 — 2026-12-24

- **Added:** docs: the editor in a dialog of your own, with what that dialog must do (tasks.md P85-T12).
- **Added:** `required: true` on a field, with `requiredText` and `optionalText` on the editor, puts your "(required)" or "(optional)" after the label, as the headless `Field` does, and `data-required` on the field (tasks.md P86-T10).
- **Added:** field kind `group`: fields that are `partOf` it answer one question together, such as a start and an end, with one legend and one error between them; the patch has only the parts that changed (tasks.md P86-T6).
- **Added:** field kinds `number`, `time`, `email`, `url`, `tel` and `checkbox`, and `toValues` and `toRecord` to give a draft your own values (0, false, null) and get them back (tasks.md P86-T6).
- **Fixed:** cancel, reset and a new draft clear a native date the browser could not read yet.
- **Added:** `draft.relabel(fields, { validate })` changes the language of an open form: the same fields in other words, with everything typed kept and the errors on show put in the new words (tasks.md P86-T6).
- **Added:** `onconfirm` may return a promise. The editor is busy until it settles, so a second press or Enter does not save twice, and `bind:pending` tells the dialog around it. It may resolve with `{ saved, errors, formErrors }`: what was saved is no longer a change, and what was refused is shown and focused (tasks.md P86-T6). If you already pass an `async` handler, the editor is now busy while it runs.
- **Fixed:** `cancel`, `reset` and a new draft clear text that a `custom` or `list` field holds but its value does not, such as a date half typed. Those fields are drawn again, so state of their own (an open panel) starts over too.
- **Added:** `snapshot().start`, a number that changes when a draft starts over, for keying a control you draw yourself (tasks.md P86-T6).
- **Fixed:** a `custom` field of several boxes, such as a date in three parts, can be focused: when no control has the field's id, focus goes to its first one, and so do `fieldId`, `fieldIds` and the error summary's links.
- **Added:** a date half typed is no longer saved as a blank: a `custom` field with a `badInputMessage` shows it when its value is blank while one of its text boxes is not. If you gave a `custom` field that message, this is new behaviour.
- **Added:** `realDate(message)`, a validator for a whole or partial date that is in the calendar, so not 31 February (tasks.md P86-T6).
- **Added:** errors of the form as a whole, such as "Enter a telephone number or an email" or "Somebody else has changed this record": a record validator may return a string, and `draft.reject(errors, formErrors)` takes one or a list. The editor shows them above the fields, in `record-editor-error-summary`, and focuses them. The `errorSummary` snippet receives them as `formErrors`.
- **Changed:** an invalid result's `first` is absent when only the form as a whole is in error, so check it before use (tasks.md P86-T6).
- **Added:** `RecordEditorFields`, the fields and their errors inside a form you already have, with no `<form>` or buttons; several may share one draft. `RecordEditor` now draws its fields with it, with the same markup (tasks.md P86-T6).
- **Added:** `createRecordDraft(fields, values, { validate })`: record validators, for a rule between fields ("the end must be after the start"). Each returns messages by the key of the field that shows them (`RecordValidator`, `RecordValidationContext`, `CreateRecordDraftOptions`; tasks.md P86-T6).
- **Added:** `sections` groups the fields under legends, some of them collapsible (`RecordEditorSection`). A closed section keeps its drafts and errors, and an invalid confirmation opens every section with an error (tasks.md P86-T6).
- **Fixed:** `RecordEditorDialog` no longer tries to focus a field inside a closed `<details>`, which cannot take focus; it focuses the summary.
- **Added:** `readOnly` on a field: its label and value as selectable text, with no control, among fields that are still edited. It is not validated or patched, and `draft.reject()` throws on it; other fields' rules still see its value (tasks.md P86-T6).
- **Added:** `visibleWhen` on a field: show it only while a rule on the draft is true ("Which medicine?" after "Yes"). A hidden field is not drawn, validated or patched, and has no error; its draft is kept, so showing it again restores what was typed. Rules are read in field order and see a hidden field as `""`, so a follow-up of a hidden follow-up goes with it. A value already saved is left alone: clear it yourself if hiding should. `draft.hidden` lists the hidden keys, and `reject()` throws on one (tasks.md P86-T6).
- **Added:** two examples of the dialog parts: `examples/caller-owned-dialog.svelte` (RecordEditor in the caller's own dialog) and `examples/centred-dialog.svelte` (RecordEditorDialog with its heading, close button, scrolling body and footer), with tests. A table in the specification lists the parts it shares with the confirmation and timeout dialogs (tasks.md P96-T21).
- **Added:** `readOnly` on `RecordEditor`: every field's label and value as selectable text, in `record-editor-value` named by its label (a set's chosen options as a list, each in its language; a choice by its option's label, a retired one by `unlistedLabel`), with no controls, errors, counts or actions, and `data-read-only` on the form. `confirm()` does nothing, and the confirm and cancel labels are not required. `custom` and `list` fields are drawn by `custom`, whose argument now has `readOnly` (tasks.md P86-T6).
- **Fixed:** `RecordEditorDialog`'s first focus passed to a hidden input (so nothing took focus) and entered a radio group at its first radio even when another was checked; it now passes over hidden inputs and enters a group at its checked radio, as Tab does (tasks.md P86-T6).
- **Added:** a `RecordEditorDialog` body that overflows is a tab stop, `role="region"` named by the heading, with `data-scrollable`, so the keyboard can scroll a body with nothing focusable in it (WCAG 2.1.1, axe `scrollable-region-focusable`). A `ResizeObserver` watches it only while the dialog is open (tasks.md P86-T6).
- **Added:** `characterCount: { max, unit?, trim? }` on a `text` or `paragraph` field and the `counter` snippet, which draws the count (`RecordEditorCounter`: `measureText`'s count, max, remaining and over, with the key and control id) below the control in `record-editor-counter`, named by the control's `aria-describedby`. Feed it to a `CharacterCounter`; pair it with `maxLength` and the same options for the error. A field with `characterCount` and no `counter`, `characterCount` on another kind, or a bad `max` throws (tasks.md P86-T6).

## 0.3.0 — 2026-12-17

- **Added:** `errorSummary`, the consumer's error summary at the top of the form while there are errors, given each error's key, label, message and control id in field order, in a focusable `record-editor-error-summary`; with it, an invalid confirm and `reject()` focus the summary instead of the first field (the GOV.UK and NHS pattern). `fieldId(key)` returns a field's control id, and `oninvalid`'s result has `fieldIds`. Types `RecordEditorErrorSummary` and `RecordEditorErrorSummaryItem` (tasks.md P86-T6).
- **Changed:** each field carries Field's class hooks beside its own: `field record-editor-field`, `field-label record-editor-label`, `field-description record-editor-hint`, `field-error record-editor-error` and `field-error-prefix record-editor-error-prefix`, so every reference theme's Field rules style a record-editor field (spacing included). With `adjacent`, the control and what sits beside it are wrapped in `record-editor-control-row`. A test checks that the Field rules of all 67 themes match (tasks.md P93-T3).
- **Added:** the exports every public prop and callback needs: `resolveAttributes`, and the types `RecordEditorDone`, `RecordEditorInvalid`, `RecordDraftOptions` and `RecordAttributeValue`. The specification is now one document, [spec/record-editor](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/record-editor/index.md): v1, normative, which is what this package ships, and v1.1, staged; the package's `spec/index.md` points to it. New tests for the v1 rules that had none: Enter in a paragraph is a line break, and `closeIcon` (tasks.md P86-T5).

## 0.2.0 — 2026-12-16

- **Changed:** `RecordEditorDialog` joins the open-modal stack it shares with the headless package's dialogs (`isTopModal`, through the global `Symbol.for("lily.openModals")`, so it needs no dependency). A modal opened above it before its first field is focused, such as a session warning, keeps focus (tasks.md P87-T14).
- **Changed (the Roadmaps audit, 2026-12-16):** `RecordEditorDialog` renders only while `open`: a closed editor keeps no dialog, body or fields in the page. It still opens with `showModal()` and returns focus on closing, and a late `close` from a dialog already taken out of the page is ignored.
- **Added:** `maxLength(limit, message, options)`, counted as `measureText` counts (grapheme clusters by default), so a `CharacterCounter` and the error agree; `measureText` and `textLength` are exported. `maxCodePoints` counts through the same module.
- **Changed:** the props are typed against the element (`<form>`, `<dialog>`) instead of `[key: string]: unknown`, and `class` takes an array or object; the package declares `"sideEffects": false`.
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.1.0 — Unreleased

- `RecordEditor`: `confirm(intent)` with `result.intent`, `record-editor-fields` around the fields, `errorPrefix`, option `lang`, `adjacent`, `ownLabel` custom fields, function attributes read again on focus, and `reject(errors)` (P85-T3, from the Roadmaps integration).
- `createRecordDraft(fields, values, { baseline })`, `reset(values, { baseline })`, `context.baseline`, `maxItemCodePoints(…, { parse })` and `draft.reject(errors)`, and `draft.accept(values)` for part of a draft saved (P85-T2, P85-T14, from the Roadmaps integration).
- First version. Svelte 5 record editor: `createRecordDraft`, a framework-free draft that returns only what changed;
  `RecordEditor`, the form of fields; `RecordEditorDialog`, a modal dialog, centred or as a side panel, that requests
  closing with a reason and returns focus. No data source access. Headless, SSR-safe, no CSS. Made for the Roadmaps
  staff editor (tasks.md P84-T1).

---

Lily™ and Lily Design System™ are trademarks.
