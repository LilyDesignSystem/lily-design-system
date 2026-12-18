# Record editor

The one specification of the record editor helper (tasks.md P86-T5): **v1**, which is normative and is what ships, and
**v1.1**, which is staged and not yet built. Every rule in v1 is exercised by a test; anything in neither part is out of
scope. Package: [`@lilydesignsystem/svelte-record-editor`](../../lily-design-system-svelte-record-editor/index.md) (the
reference), with React, Vue, Solid, Angular and Web Components ports that follow it.

Origin: the reusable form of the Roadmaps staff editor specification (a draft of 2026-12-14, "A reusable form with
Roadmaps-specific fields"): its `EditorForm` is `RecordEditor` with `createRecordDraft`, its `EditorSurface` is
`RecordEditorDialog`. Named `record-editor` because Lily's `*-editor` names say what is edited (Markdown, Org text, a
record), and `*Dialog` because the suffix table maps it to `<dialog>`. The 1.0 API is whatever ships here (P87-T1).

An earlier design on this page (typed values, `createRecordEditor`, `diffRecord`, `validateRecord`, `placement` with
inline, dialog and drawer) was never built and disagreed with the package's own spec. It is folded into v1.1 below under
the shipped names; [spec/history](../history/index.md) keeps the decision.

## 1. Goal and non-goals

Edit one record's fields in a local draft, and hand back exactly what changed, without ever touching a data source.

Not the package's: reading, saving, retrying, conflict resolution, permissions, publication or tenancy (the
application's); autosave of any kind or a global save shortcut; rendering arbitrary components by name or writing dotted
paths into domain objects; bundled CSS, fonts or English.

## 2. v1 (normative)

### 2.1 Public API

Exports from `index.ts`: `RecordEditor` (also the default), `RecordEditorDialog`, `createRecordDraft`, the validators
`required`, `maxCodePoints`, `maxLength`, `maxItemCodePoints` and `notAfterToday`, `localToday`, `itemsOf`, `valueOf`,
`resolveAttributes`, `RECORD_FIELD_KINDS`, `measureText` and `textLength`; and the types `RecordDraft`,
`RecordDraftOptions`, `RecordDraftResult`, `RecordDraftSnapshot`, `RecordField`, `RecordFieldKind`, `RecordChoice`,
`RecordAttributeValue`, `RecordValues`, `Validator`, `ValidationContext`, `ConfirmOptions`, `RecordEditorCustomField`,
`RecordEditorActions`, `RecordEditorDone`, `RecordEditorInvalid`, `RecordEditorErrorSummary`, `RecordEditorErrorSummaryItem`, `RecordEditorCounter`, `TextLength`, `TextLengthOptions` and `TextLengthUnit`.
Every type a public prop or callback uses is exported. Props and examples: the package's
[index.md](../../lily-design-system-svelte-record-editor/index.md).

### 2.2 Values and fields

1. **Values are strings.** A record is `Record<K, string>`. A `set` or `list` value is one item per line
   (`itemsOf`, `valueOf`); a date is `YYYY-MM-DD`; a checkbox is `"true"` or `""`. See section 3 item 8 for typed values.
2. **Kinds**: `text`, `paragraph`, `number`, `date`, `time`, `email`, `url`, `tel`, `checkbox`, `choice`, `set`, `list`, `group`, `custom` and `fixed` (`RECORD_FIELD_KINDS`). A
   `fixed` field is shown, never edited, validated or patched.
3. **A field** has a `key`, `kind` and visible `label` (its accessible name), and may have a `hint`, `options` (with an
   optional `lang` per option), `unlistedLabel` for a retired choice, `trim`, `validate`, `badInputMessage`, `equals`,
   `attributes` (a function is read when the control renders and again when it takes focus) and `ownLabel` (a `custom`
   or `list` field that draws its own label, hint and error; any other kind throws).
   `visibleWhen(draft)` shows the field only while it returns true (P86-T6). A hidden field is not drawn, validated or
   patched, is not in `changed` and has no error; its draft is kept, so showing it again restores what was typed. Rules are
   read in field order and see trimming fields trimmed and every hidden field as `""`, so a follow-up of a hidden follow-up
   is hidden too: a rule depends on earlier fields. Validators see a hidden field as `""` as well. A saved value of a hidden
   field is not in the patch, so it stays as it is: an application whose rule should clear it does so itself.
   `draft.hidden` lists the hidden keys, for a caller that draws the fields.
   `readOnly` on a field shows its label and value as text (`record-editor-value`, `data-read-only` on the field) with no
   control (P86-T6). It is not validated or patched, is not in `changed`, ignores `change`, and `reject` throws on it; rules
   and validators see its value. A `custom` or `list` one is drawn whole by its drawer, told `readOnly`.
4. **Equality by kind.** `text` after trimming, `set` ignoring order and duplicates, `list` by items in order,
   otherwise exact; a field's `equals` overrides.

### 2.3 The draft

5. **Three boundaries.** Typing changes the draft; Done returns a patch (the caller stages it); a separate, confirmed
   action of the caller writes. Nothing in the package writes.
6. **The draft is captured once**, by `createRecordDraft(fields, values, options)`, when the caller opens the editor.
   Incoming data never changes it; a refresh is shown beside it by the caller, and `opened` stays the base.
7. **The patch is minimal.** Only fields whose value differs from the baseline by the field's equality, after trimming
   where the field trims. A deliberate clear of a populated field is `""` in the patch. `base` holds the opening value of
   each patched field. The baseline is the opening values unless `options.baseline` gives others (a new record's
   defaults are validated as changes and returned in the patch with `baseline: {}`).
8. **Commands.** `change(key, value)` (a fixed field or unknown key is ignored), `confirm(options)`, `cancel()`,
   `reset(values, options)` ("Add and start another"), `reject(errors)` (a refused write's field errors, the draft
   kept; returns the first field for focus), `accept(values)` (part of the draft was saved; what did not save stays
   changed), `snapshot()` and `subscribe(listener)`. `reject` and `accept` throw on a key that is not a field,
   and `reject` on a hidden one, whose error could not be seen.
9. **Configuration errors throw**: duplicate field keys; a `list` or `custom` field with no `custom` snippet; the default
   buttons without `confirmLabel` and `cancelLabel`; `ownLabel` on another kind.

### 2.4 Validation and confirmation

10. **On confirmation, in field order.** Each field's validators run in order and the first message wins; a fixed field
    is not validated. Validators are told whether the value changed, the opening value, the baseline and the whole draft,
    so limits can apply to new or changed values only, and rules can span fields. A field the browser reports as bad
    input (`validity.badInput`, an incomplete date) gets its `badInputMessage`; a field without one is a defect and
    throws. The result names the first invalid field.
11. **Messages are the consumer's.** Validators take the message; the package ships no English. Lengths count code
    points or grapheme clusters as asked (`maxLength`, `textLength`).
12. **Results.** `onconfirm` gets `{ kind: "done", patch, base, intent }`; `oninvalid` gets `{ kind: "invalid", first,
errors, intent }`. `intent` names a secondary action from the `actions` snippet ("another"); Enter always confirms
    with none.

### 2.5 The form (`RecordEditor`)

13. **Focus.** An invalid confirmation moves focus to the consumer's `errorSummary` when there is one (P86-T6), else to the
    first invalid control; each error is linked with
    `aria-describedby`, prefixed with the consumer's `errorPrefix`, and is not a live region, so it is read once. Valid
    input takes no focus: an inline editor leaves focus alone on mount.
14. **Busy.** While `busy`, confirm, cancel, Escape and Close do nothing; buttons are `aria-disabled`, not `disabled`, so
    focus stays on them; `aria-busy` is set.
15. **Snippets.** `custom` draws `list` and `custom` fields from a `RecordEditorCustomField` (ids, value, change, error);
    `adjacent` draws something beside a field's control; `actions` replaces the default buttons.
    `counter` draws the count of each `text` or `paragraph` field with `characterCount` (`measureText`'s measure, with the
    key and control id) below the control, in `record-editor-counter`, which the control's aria-describedby names; a
    field with `characterCount` and no `counter` throws, as does `characterCount` on another kind or a bad `max`.
    `errorSummary` draws the consumer's summary at the top of the form while there are errors, with each error's key,
    label, message and control id in field order, inside a focusable `record-editor-error-summary`; `reject()` focuses it
    too. `fieldId(key)` returns a field's control id, and `oninvalid`'s `fieldIds` maps each invalid field to it.
16. **Markup.** A `<form class="record-editor">` with the consumer's class and rest attributes; a label, hint and error
    per field; native controls; Enter in a single-line field confirms, Enter in a paragraph is a line break.
    Each field carries Field's hooks beside its own (P93-T3): `field record-editor-field`, `field-label
record-editor-label`, `field-description record-editor-hint`, `field-error record-editor-error` and `field-error-prefix
record-editor-error-prefix`, a `<fieldset>` with a `<legend>` for a set, so every theme's Field rules style it;
    with `adjacent`, the control and what sits beside it are in a `record-editor-control-row`.
    A field with `required: true` has `data-required` and the consumer's `requiredText` after its label, in
    `field-required record-editor-required`; any other has their `optionalText`, in `field-optional record-editor-optional`.
    A group's parts and a field this person cannot change get no `optionalText`, and the latter no `requiredText` (P86-T10).

### 2.6 The surface (`RecordEditorDialog`)

17. **A real modal, mounted only while open.** Nothing renders while `open` is false; open, it is a `<dialog>` opened
    with `showModal()`, in the shared modal stack, with first-field focus: the element with `autofocus`, else the body's
    first control, passing over hidden inputs, and a radio group's checked radio rather than its first (P86-T6). A body
    that overflows is a tab stop, `role="region"` named by the heading, with `data-scrollable`, so the keyboard can
    scroll it (WCAG 2.1.1); it stops being one when it no longer overflows.
18. **It never closes itself.** Escape and the close button call `onrequestclose(reason)`; the caller closes. No light
    dismiss. A nested widget that prevents its Escape keydown keeps the dialog from cancelling.
19. **Focus return.** On close, focus goes to `opener` (default: the element focused at opening, never `<body>`); if it
    is gone, to `returnFocus()`.
20. **Same DOM across widths.** `placement` (`center` or `side`) is an attribute; switching it re-renders nothing.
    `heading`, `headingLevel` and `closeLabel` are the consumer's; `closeIcon` replaces the built-in icon.
21. **Unused means free.** No timers or document listeners; the dialog's own events, and one `ResizeObserver` on the
    body, which exists only while the dialog is open, since nothing renders while it is closed.

#### Dialog parts (P96-T21)

The Roadmaps tracker asks for one set of dialog parts. The record editor's surface has five hooks. Lily's other modals
have only the surface hook, because their content is the caller's. A theme styles the surfaces together
(`--lily-dialog-*` on `dialog`, `alert-dialog`, `timeout-dialog`) and `record-editor-dialog` on its own. Focus,
inertness and scroll come from `showModal()` and the shared modal stack, never from a theme: the browser tests run the same
journeys with every reference theme loaded.

| Part           | `RecordEditorDialog`                                                                 | Caller-owned `Dialog`                                  | `AlertDialog`                   | `TimeoutDialog`                        |
| -------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------- | -------------------------------------- |
| Surface        | `record-editor-dialog`, `data-placement`                                             | `dialog`                                               | `alert-dialog`                  | `timeout-dialog`, `role="alertdialog"` |
| Heading (name) | `record-editor-dialog-heading`, by `aria-labelledby`                                 | the caller's heading, by `aria-labelledby`, or `label` | `alert-dialog-title`            | `label`, or the caller's heading       |
| Scrolling body | `record-editor-dialog-body`, a named region with `data-scrollable` when it overflows | the `<dialog>` itself                                  | `alert-dialog-content`          | the `<dialog>` itself                  |
| Dismiss        | `record-editor-dialog-close`, a request through `onrequestclose`                     | the caller's button, and Escape                        | the caller's button, and Escape | the caller's button, and Escape        |
| Footer         | `record-editor-dialog-actions`, outside the body                                     | the form's `record-editor-actions`                     | the caller's buttons            | the caller's buttons                   |

The form's own Done and Cancel are always in `record-editor-actions`, whatever surface holds the form. Examples:
`examples/caller-owned-dialog.svelte` and `examples/centred-dialog.svelte` in the Svelte package. The headless package's
`browser-tests/dialog-parts.browser.ts` runs RecordEditor's markup in a caller-owned `Dialog` under all 74 themes at
320px. It also covers a `TimeoutDialog` stacked over an invalid, scrolled form: the form keeps its value and its scroll,
and Escape returns focus to the invalid field. A dialog whose content loads after it opens is the recipe
`recipes/dialog/deferred-content.html`.

### 2.7 Tests

- `record-draft.test.ts`: the worked example (a clear plus a concurrent refresh gives `{ statusLabel: "" }`), minimal
  patches, baselines, equality by kind, fixed fields, field-order validation, legacy over-limit values, code points,
  midnight, bad input, cancel, reset, reject, accept, subscriptions, duplicate keys, `resolveAttributes`.
- `RecordEditor.test.ts`: names and links, retired choices, the patch from real typing, focus on the first invalid
  field, Enter, Cancel, busy by keyboard and pointer, external changes, the snippets, the missing drawer, intent, no
  style and no English.
- `RecordEditorDialog.test.ts` and `e2e/dialog.spec.ts` (Chromium, Firefox, WebKit): modal and inert, first-field
  focus, Escape and Close as requests, nested Escape, busy, width switching, focus return and its fallback.
- The same four `e2e/` specs run against the React, Vue, Solid, Angular and Web Components editors, in the three engines:
  `pnpm run test:e2e:ports` in the Svelte package, with a harness page in each package's `e2e/` (P86-T12). Not in CI yet.
- `ssr.test.ts`: server rendering; `examples.test.ts`: the guide's examples run.

### 2.8 Roadmaps acceptance it serves

A2 (draft stable across refresh, Cancel keeps earlier pending edits, Done changes only edited fields, legacy limits,
intentional clears) and the form-surface parts of A8 (Escape, validation, return focus). The rest of the Roadmaps
acceptance list belongs to the application.

## 3. v1.1 (staged, not built)

Each item names its task; each is additive, so v1 code keeps working.

1. **Healthcare forms (P86-T6).** Already in v1: `fieldId`, `fieldIds`, the `errorSummary` snippet (rules 13 and 15) and
   `record-editor-control-row` (rule 16). (Already in v1: `closeIcon`, the dialog mounted only while open,
   the theme rules, `characterCount`, checked radios in the first focus and the focusable scrolling body.) A date in three parts is in v1 (2026-12-18): `date-field` drawn as a `custom` field, with no change to it. Where no control has
   the field's id, focus and a summary's link go to the first one the field holds, and a `custom` field with a `badInputMessage` is
   in error when its value is blank while one of its text boxes is not, so a date half typed is never saved as none.
   `realDate` refuses a date not in the calendar. `cancel`, `reset` and a new draft draw `custom` and `list` fields again (keyed on `snapshot().start`), so half-typed parts go.
2. **One contract with Field (P86-T10, done 2026-12-18).** The label, the words after it, the hint, the error and its
   prefix, the ids between them and the invalid state are the same markup in `RecordEditor` and `Field`, and
   `field-parity.test.ts` renders both and compares them, required and optional, with and without a hint and an error, so
   they cannot drift. They stay two pieces of code: sharing one component would make this package, which has no
   dependencies, depend on `svelte-headless`. What differs by design: the hint's id ends in `-hint`, not `-desc`, and the
   error always sits before the control. The comparison found that a field could not say it must be answered: `required`
   on a field, with `requiredText` and `optionalText`, is in all six ports.
3. **`RecordEditorFields`.** In v1 in all six ports (P86-T6, 2026-12-18): the same fields and errors inside a consumer's existing
   form, with no `<form>`, action bar or summary. `RecordEditor` draws its fields with it, so there is one implementation.
   Several may share one draft, each drawing the `fields` it names, with the same values and errors; `confirm()`,
   `badInput()` and `reject()` serve the consumer's submit handler, and busy belongs to the consumer's form.
4. **Sections.** In v1 in all six ports (P86-T6, 2026-12-18): `sections`, a list of `{ key, legend, fields, collapsible?, open? }`,
   drawn as a `<fieldset>` with a `<legend>`, or a `<details>` when collapsible. It only groups what is drawn; the draft does
   not know of it. Together the sections hold every field once, in the draft's order, or the editor throws. A closed section
   keeps its drafts and errors; an invalid confirmation and `reject()` open every section with an error, `focusField` the
   one it needs; a section with no visible field is not drawn.
5. **Read-only.** In v1 (P86-T6): `readOnly` on one field in all six ports (rule 3, 2026-12-18), and on the whole editor in
   all six (2026-12-18), which shows every field that way with no errors, counts or actions, `data-read-only` on the form,
   and a `confirm()` that does nothing; `custom` is told `readOnly`. `visibleWhen` is in v1 too (rule 3, 2026-12-18, all
   six). A modal read-only view needs the consumer's close label.
6. **Record validators.** In v1 in all six ports (P86-T6, 2026-12-18): `validate` in `createRecordDraft`'s options, one or a
   list, run after the field validators on the same draft. Each returns messages by field key; a field's own message wins,
   then the first validator's, and `first` stays in field order. Naming a field the person cannot change throws. A string
   instead is an error of the form as a whole; `reject(errors, formErrors)` takes it too. The editor draws those above the fields
   in `record-editor-error-summary` (or gives them to the `errorSummary` snippet) and focuses them before any field;
   `first` is absent when no field is in error.
7. **Changing language.** In v1 in all six ports (P86-T6, 2026-12-18): `draft.relabel(fields, { validate })` takes the same keys,
   order and kinds in other words, and keeps the draft. The errors of the last confirm are reworded by running the new
   validators on the answers that confirm looked at, so none appears or goes; `reject`'s words are the caller's. This replaces
   the issue codes planned here (`{ code, params }` and a formatter): labels, hints and options had to change with the errors
   anyway, and existing validators work as they are.
8. **Typed values.** In v1 in all six ports (P86-T6, 2026-12-18): `number`, `time`, `email`, `url`, `tel` and `checkbox` kinds. The
   draft still holds strings; `toValues(fields, record)` and `toRecord(fields, patch)` convert, keeping `0`, `false` and `null`, and throw
   on what cannot be held. Numbers compare by amount, digit for digit. The browser's own controls do the parsing and
   formatting, so a decimal comma works and there is no `parse` or `format`; the shared typed fields, which belong to the grids'
   cells, are not used. Text the browser cannot read is never wiped while it is typed, is refused with `badInputMessage`, and is
   cleared by a cancel, a reset or a new draft (`clearUnread`).
9. **Several values under one question.** In v1 in all six ports (P86-T6, 2026-12-18). A
   `group` field has a label, a hint and an error but no value; the fields straight after it that are `partOf` it are its
   parts, each changed, validated and patched by itself. A rule between them is the group's `validate`: one error, which
   describes each part. A group's `visibleWhen` and `readOnly` cover its parts. This replaces a custom control declaring
   several keys; one control that writes several keys, such as a range calendar, is not covered.
10. **Pending confirmation.** In v1 in all six ports (P86-T6, 2026-12-18): `onconfirm` may return a promise; until it settles the editor
    is busy (one call for repeated clicks and Enter) and `pending`, bindable, says so. It may give
    `{ saved?, errors?, formErrors? }`: `saved` is accepted as the new baseline, the errors are shown as by `reject()`, and the
    draft is kept. With no `saved` nothing is assumed saved. A rejection is neither caught nor retried. The outcome goes to
    the draft that was confirmed, and a new draft is not held up. React and Solid take the promise from `onConfirm` and say so with `onPendingChange`; in Vue, Angular and Web Components, whose confirmation is an event, a `confirmWith` function gives it.

Acceptance tests for v1.1, one per numbered case of the earlier design: an edited nested value leaves the supplied
record unchanged; reverting clears dirty; a range reports only its changed keys; hiding omits changes and showing
restores the draft; a refresh preserves unsent typing; one handler call during async confirmation; a modal traps focus
and respects a nested popup's Escape; an embedded form has one `<form>`; labels change language without losing the
draft, and a right-to-left example reflows at 320 CSS pixels and 400% zoom; hydration has no id collisions.

---

Lily™ and Lily Design System™ are trademarks.
