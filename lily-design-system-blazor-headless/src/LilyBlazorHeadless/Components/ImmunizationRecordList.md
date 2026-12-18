# ImmunizationRecordList

A list of a patient's immunizations, whose status is never blank.

A Blazor component that renders `<ul>`.

See `components/immunization-record-list/index.md` for the canonical documentation, and [spec/healthcare-ui](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/healthcare-ui/index.md) for the rules.

## Props

- `status`: "known" | "none-known" | "not-recorded" | "unavailable" | "omitted" | "not-applicable" (required) — rendered as `data-status`
- `statusLabel`: string (required) — the status in words; names the list, and is its one item unless status is `known`
- `label`: string (optional) — the accessible name, when it should differ from `statusLabel`
- `conflictLabel`: string (optional) — your words for a list that says none are known and holds an entry, shown instead of `statusLabel`; the list never says both
- `EntryCount`: number (optional) — how many entries you render, withdrawn ones not counted. Lily items count themselves, in a static server render too, so this is only for entries written as plain `<li>` elements
- `ChildContent`: slot (optional) — `immunization-record-list-item` items

---

Lily™ and Lily Design System™ are trademarks.
