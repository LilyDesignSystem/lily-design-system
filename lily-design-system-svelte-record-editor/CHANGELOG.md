# Changelog — @lilydesignsystem/svelte-record-editor

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## 0.1.0 — Unreleased

- `createRecordDraft(fields, values, { baseline })`, `reset(values, { baseline })`, `context.baseline`, `maxItemCodePoints(…, { parse })` and `draft.reject(errors)`, and `draft.accept(values)` for part of a draft saved (P85-T2, P85-T14, from the Roadmaps integration).
- First version. Svelte 5 record editor: `createRecordDraft`, a framework-free draft that returns only what changed;
  `RecordEditor`, the form of fields; `RecordEditorDialog`, a modal dialog, centred or as a side panel, that requests
  closing with a reason and returns focus. No data source access. Headless, SSR-safe, no CSS. Made for the Roadmaps
  staff editor (tasks.md P84-T1).

---

Lily™ and Lily Design System™ are trademarks.
