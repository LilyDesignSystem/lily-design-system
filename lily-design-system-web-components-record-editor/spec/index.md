# RecordEditor — Specification

Single source of truth for the `@lilydesignsystem/web-components-record-editor` Web Components helper. Anything not in this spec is
out of scope; anything in it must be exercised by a test.

Sibling files: `record-draft.ts` (the draft controller and validators, synced from `shared/`), `record-editor.ts`
(`<lily-record-editor>`), `record-editor-dialog.ts` (`<lily-record-editor-dialog>`), `*.test.ts` (Vitest), `index.ts`
(barrel; registers both), `index.md` (guide). The contract is the Svelte package's, with Web Components names: the
events `recordconfirm`, `recordinvalid`, `recordcancel` and `requestclose`, the properties `draft`, `renderCustom` and
`renderActions` (each may return `{ node, update }`), kebab-case attributes, and the methods `confirm`, `cancel`,
`focusField` and `focusFirst`.

Origin: the reusable form the Roadmaps staff editor specification proposes for Lily
(a draft of 2026-12-14, "A reusable form with Roadmaps-specific fields"): its `EditorForm` is `RecordEditor` with `createRecordDraft`, its `EditorSurface` is `RecordEditorDialog`.
Named `record-editor` because Lily's `*-editor` names say what is edited (Markdown, Org text, a record), and
`*Dialog` because the suffix table maps it to `<dialog>`.

## 1. Goal

Edit one record's fields in a local draft, and hand back exactly what changed, without ever touching a data source.

## 2. Non-goals

- Reading, saving, retrying, conflict resolution, permissions, publication or tenancy: the application's.
- Autosave of any kind; a global save shortcut.
- Rendering arbitrary components by name, or writing dotted paths into domain objects.
- Bundled CSS, fonts or English.

## 3. Rules

1. **Three boundaries.** Typing changes the draft; Done returns a patch (the caller stages it); a separate, confirmed
   action of the caller writes. Nothing in the package writes.
2. **The draft is captured once**, by `createRecordDraft`, when the caller opens the editor. Incoming data never
   changes it. A refresh is shown beside it by the caller; `opened` stays the base.
3. **The patch is minimal.** Only fields whose value differs from the opening value by the field's equality, after
   trimming where the field trims. A deliberate clear of a populated field is `""` in the patch. A fixed field is
   never in it. `base` holds the opening value of each patched field.
4. **Equality by kind.** `text` after trimming, `set` ignoring order and duplicates, `list` by items in order,
   otherwise exact; a field's `equals` overrides.
5. **Validation on confirmation, in field order.** Each field's validators run in order and the first message wins;
   a fixed field is not validated. Validators know whether the value changed, so limits can apply to new or changed
   values only. A field the browser reports as bad input (`validity.badInput`, an incomplete date) has its
   `badInputMessage`; a field without one is a defect and throws. The result names the first invalid field.
6. **Focus.** An invalid confirmation moves focus to the first invalid control, after the draft has told the form (synchronously), so its error is
   already linked when focus reads it; the error is linked with
   `aria-describedby` and is not a live region, so it is read once.
7. **Busy.** While `busy`, confirm, cancel, Escape and Close do nothing; buttons are `aria-disabled`, not
   `disabled`, so focus stays on them; `aria-busy` is set.
8. **The surface never closes itself.** Escape and the close button dispatch `requestclose` with the reason; the caller closes.
   No light dismiss. A nested widget that prevents its Escape keydown keeps the dialog from cancelling.
9. **Focus return.** On close, focus goes to `opener` (default: the element focused at opening, never `<body>`); if
   it is gone, to `returnFocus()`.
10. **Same DOM across widths.** `placement` is an attribute; switching it re-renders nothing.
11. **A drawn field needs its drawer.** A `list` or `custom` field with no `renderCustom` throws when the draft is set; so do the
    default buttons without `confirmLabel` and `cancelLabel`. Duplicate field keys throw.
12. **Unused means free.** No timers, observers or document listeners; the dialog's own events only.

## 4. Public API

See [index.md](../index.md). Exports: `RecordEditor` (`<lily-record-editor>`), `RecordEditorDialog` (`<lily-record-editor-dialog>`), `createRecordDraft`, `required`,
`maxCodePoints`, `maxItemCodePoints`, `notAfterToday`, `localToday`, `itemsOf`, `valueOf`, `RECORD_FIELD_KINDS` and the
types.

## 5. Tests

- `record-draft.test.ts`: the same file as the Svelte package's (`shared/record-draft.test.ts`).
- `record-editor.test.ts`: names and links, retired choices, the patch from real typing, focus on the first invalid
  field and its error linked at the moment of focus, Enter, Cancel, busy by keyboard and pointer, external changes,
  `renderActions` and `renderCustom` with their `update`, a new draft, `focusFirst`, the missing drawer, form reset,
  subscribing only while connected, no style and no English.
- `record-editor-dialog.test.ts`: modal, first-field focus, Escape and Close as requests, busy, focus return and its
  fallback, the heading level. Real-browser checks (inertness, nested Escape, width switching) are in the Svelte
  package's `e2e/dialog.spec.ts`; a Web Components Playwright suite is not written yet.
- `examples.test.ts`: the roadmap example end to end.

## 6. Roadmaps acceptance it serves

A2 (draft stable across refresh, Cancel keeps earlier pending edits, Done changes only edited fields, legacy limits,
intentional clears) and the form-surface parts of A8 (Escape, validation, return focus). The rest of the Roadmaps
acceptance list belongs to the application.
