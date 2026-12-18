# InternationalPatientSummarySection

One section of an International Patient Summary: a `<section>` named by its heading, carrying its key, LOINC code, status and required flag as data.

An Angular standalone component (selector `lily-international-patient-summary-section`) that renders `<section>`.

See `components/international-patient-summary-section/index.md` for the canonical documentation.

## Props

- `section`: string (required) — the IPS section key, such as `allergies`; `data-section`
- `heading`: string (required) — the heading, the consumer's words
- `headingLevel`: 2 to 6 (default 2)
- `status`: `"known" | "none-known" | "not-recorded" | "unavailable" | "omitted"` (default `"known"`); `data-status`
- `statusLabel`: string — the status in words; required for any status but `known`
- `entryCount`: number (optional) — how many entries you render, refuted and entered-in-error ones not counted. With it, a `none-known` section that holds one leaves its status line out of server HTML too; give the record list inside its `entryCount` as well
- `code`: string (optional) — the LOINC code; default the IPS code for the key; `data-code`
- `required`: boolean (optional) — default whether the IPS requires the section; `data-required`
- `id`: string (optional) — default `international-patient-summary-{section}`
- `idPrefix`: string (default `"international-patient-summary"`) — the same as its summary's
- content marked `narrative`, shown in a `<details>` when `narrativeLabel` is given; `narrativeOpen` — the author's narrative in a `<details>`
- default content (optional) — the section's entries

---

Lily™ and Lily Design System™ are trademarks.
