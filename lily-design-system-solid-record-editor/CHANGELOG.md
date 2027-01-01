# Changelog — @lilydesignsystem/solid-record-editor

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.1.0 — Unreleased

- `createRecordDraft(fields, values, { baseline })`, `reset(values, { baseline })`, `context.baseline`, `maxItemCodePoints(…, { parse })` and `draft.reject(errors)`, and `draft.accept(values)` for part of a draft saved (P85-T2, P85-T14, from the Roadmaps integration).
- First version, a Solid 2 port of `@lilydesignsystem/svelte-record-editor` (tasks.md P84-T2): `createRecordDraft`,
  the same framework-free draft (from `shared/`); `RecordEditor`, the form of fields; `RecordEditorDialog`, a modal
  dialog, centred or as a side panel, that requests closing with a reason and returns focus. No data source access.
  Headless, SSR-safe, no CSS.

---

Lily™ and Lily Design System™ are trademarks.

- **Added:** docs: the editor in a dialog of your own, with what that dialog must do (tasks.md P85-T12).
- **Fixed:** half a number stays in its box when its error is shown; it was wiped, so the message had nothing to point at (tasks.md P86-T12).
- **Fixed:** a form reset no longer unticks a `checkbox` field the draft holds as ticked.
- **Fixed:** the dialog opens on a radio group's checked radio, passes over hidden inputs and enters a closed section at its summary, and a body that overflows is a named tab stop, so the keyboard can scroll it, as in Svelte (tasks.md P86-T6).
- **Added:** `required: true` on a field, with `requiredText` and `optionalText` on the editor, puts your "(required)" or "(optional)" after the label, as the headless `Field` does, and `data-required` on the field (tasks.md P86-T10).
- **Added:** what the Svelte editor already had (tasks.md P86-T6): `RecordEditorFields` for your own form, `sections`, `group` fields, a whole-editor `readOnly`, `renderErrorSummary`, `renderAdjacent`, `renderCounter`, `errorPrefix`, `confirm(intent)`, `fieldId`, an option's `lang`, and attributes given as functions.
- **Added:** field kinds `number`, `time`, `email`, `url`, `tel` and `checkbox`, and `toValues` and `toRecord` to give a draft your own values (0, false, null) and get them back (tasks.md P86-T6).
- **Fixed:** cancel, reset and a new draft clear a native date the browser could not read yet.
- **Fixed:** a date half typed or half cleared is no longer wiped when its value goes blank.
- **Added:** `draft.relabel(fields, { validate })` changes the language of an open form: the same fields in other words, with everything typed kept and the errors on show put in the new words (tasks.md P86-T6).
- **Added:** `onConfirm` may return a promise. The editor is busy until it settles, so a second press or Enter does not save twice, and `onPendingChange` tells the dialog around it. It may give `{ saved, errors, formErrors }`: what was saved is no longer a change, and what was refused is shown and focused (tasks.md P86-T6). If you already pass an `async` handler, the editor is now busy while it runs.
- **Fixed:** `cancel`, `reset` and a new draft clear text that a `custom` or `list` field holds but its value does not, such as a date half typed. Those fields are drawn again, so state of their own (an open panel) starts over too.
- **Added:** `snapshot().start`, a number that changes when a draft starts over, for keying a control you draw yourself (tasks.md P86-T6).
- **Fixed:** a `custom` field of several boxes, such as a date in three parts, can be focused: when no control has the field's id, focus goes to its first one.
- **Added:** a date half typed is no longer saved as a blank: a `custom` field with a `badInputMessage` shows it when its value is blank while one of its text boxes is not. If you gave a `custom` field that message, this is new behaviour.
- **Added:** `realDate(message)`, a validator for a whole or partial date that is in the calendar, so not 31 February (tasks.md P86-T6).
- **Added:** errors of the form as a whole, such as "Enter a telephone number or an email" or "Somebody else has changed this record": a record validator may return a string, and `draft.reject(errors, formErrors)` takes one or a list. The editor shows them above the fields, in `record-editor-error-summary`, and focuses them. New `reject(errors, formErrors?)` on the editor shows a refused write's errors and focuses them.
- **Changed:** an invalid result's `first` is absent when only the form as a whole is in error, so check it before use (tasks.md P86-T6).
- **Added:** `createRecordDraft(fields, values, { validate })`: record validators, for a rule between fields ("the end must be after the start"). Each returns messages by the key of the field that shows them (`RecordValidator`, `RecordValidationContext`, `CreateRecordDraftOptions`; tasks.md P86-T6).
- **Fixed:** the fields and the content after them are in `<div class="record-editor-fields">`, with the actions outside it, as in Svelte. The themes space the fields through it, so they no longer run into each other.
- **Changed:** each field also carries Field's classes beside its own (`field record-editor-field`, `field-label record-editor-label`, `field-description record-editor-hint`, `field-error record-editor-error`), as in Svelte, so a theme's Field rules reach it (tasks.md P93-T3).
- **Added:** `readOnly` on a field: its label and value as selectable text, with no control, among fields that are still edited. It is not validated or patched, and `draft.reject()` throws on it; other fields' rules still see its value (tasks.md P86-T6).
- **Added:** `visibleWhen` on a field: show it only while a rule on the draft is true ("Which medicine?" after "Yes"). A hidden field is not drawn, validated or patched, and has no error; its draft is kept, so showing it again restores what was typed. Rules are read in field order and see a hidden field as `""`, so a follow-up of a hidden follow-up goes with it. A value already saved is left alone: clear it yourself if hiding should. `draft.hidden` lists the hidden keys, and `reject()` throws on one (tasks.md P86-T6).
