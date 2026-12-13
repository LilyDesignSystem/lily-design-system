# InternationalPatientSummarySection

`<lily-international-patient-summary-section>` — one section of an International Patient Summary (HL7 FHIR IPS, ISO 27269): a `<section>` named by its heading, carrying the section's key, LOINC code, status and whether the IPS requires it, as data. For any status but "known" the status words are shown under the heading. A child with slot="narrative" goes into a `<details>` after the entries, summarised by narrative-label. Children with slot="meta" and slot="warning" sit between the heading and the entries. See components/international-patient-summary-section.

- Element: `<lily-international-patient-summary-section>`

## Usage

From the Storybook story, `components/international-patient-summary-section.stories.ts`.

```html
<lily-international-patient-summary-section
  section="problems"
  heading="Problem list"
  status="not-recorded"
  status-label="Not recorded"
></lily-international-patient-summary-section>
```
