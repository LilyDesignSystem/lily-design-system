# Changelog — @lilydesignsystem/web-components-record-editor

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## 0.1.0 — Unreleased

- `createRecordDraft(fields, values, { baseline })`, `reset(values, { baseline })`, `context.baseline`, `maxItemCodePoints(…, { parse })` and `draft.reject(errors)`, and `draft.accept(values)` for part of a draft saved (P85-T2, P85-T14, from the Roadmaps integration).
- First version, a Web Components port of `@lilydesignsystem/svelte-record-editor` (tasks.md P84-T2): `createRecordDraft`,
  the same framework-free draft (from `shared/`); `RecordEditor`, the form of fields; `RecordEditorDialog`, a modal
  dialog, centred or as a side panel, that requests closing with a reason and returns focus. No data source access.
  Headless, light DOM, no CSS.

---

Lily™ and Lily Design System™ are trademarks.
