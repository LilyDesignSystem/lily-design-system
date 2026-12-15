# AGENTS — RecordEditor (Angular helper)

Single source of truth: [spec/index.md](./spec/index.md). Read it first; everything below is a fast index.

## What this package is

An Angular headless editor for one record: `createRecordDraft` (a framework-free draft controller), `RecordEditor`
(the `<form>` of fields) and `RecordEditorDialog` (a modal `<dialog>`, centred or side). Done returns only what
changed; nothing in the package reads or writes a data source. Ships no CSS and no English. Made for the Roadmaps
staff editor (a draft of 2026-12-14).

## Files

| File                                | Purpose                                                                                   |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| `spec/index.md`                     | Specification-driven contract (canonical).                                                |
| `record-draft.ts`                   | Draft controller, validators, types. No DOM. Synced from `shared/`; never edit this copy. |
| `record-editor.component.ts`        | The form (`lily-record-editor`). Angular signals + TypeScript.                            |
| `record-editor-dialog.component.ts` | The modal surface (`lily-record-editor-dialog`).                                          |
| `field-attributes.directive.ts`     | Internal: a field's `attributes` onto its control.                                        |
| `*.spec.ts`, `*.test.ts`            | Vitest specs (jsdom, TestBed).                                                            |
| `index.md`                          | User guide.                                                                               |
| `docs/accessibility.md`             | Tradeoffs, stated plainly.                                                                |
| `examples/`                         | Runnable examples.                                                                        |

## Rules that matter

- Never write to a data source, never autosave, never bind a control to the caller's live data: the draft is
  captured once.
- The patch holds changed fields only; `""` is a deliberate clear; fixed fields never appear.
- The dialog requests closing; it never closes itself. No light dismiss.
- Busy uses `aria-disabled`, not `disabled`, so focus stays.
- No English, no CSS, no inline styles. A missing drawer or message throws; nothing falls back silently.
