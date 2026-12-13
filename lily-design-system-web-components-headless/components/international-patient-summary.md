# InternationalPatientSummary

`<lily-international-patient-summary>` — an International Patient Summary (HL7 FHIR IPS, ISO 27269) laid out for a clinician: an `<article>` holding the child with slot="banner", a contents navigation, the sections (the other children) and the child with slot="details". Structure only: no FHIR parsing. The `sections` attribute (JSON: [{ key, heading, status?, id? }]) lists the sections in document order; for each required section (medications, allergies, problems) it lacks, the element adds that section with the heading from `required-headings` (JSON) and `omitted-label`, after the given sections, with a contents link to it. See components/international-patient-summary.

- Element: `<lily-international-patient-summary>`

## Usage

From the Storybook story, `components/international-patient-summary.stories.ts`.

```html
<lily-international-patient-summary
  label="Patient summary"
  contents-label="Contents"
  omitted-label="Section missing from document"
  required-headings='{"medications":"Medication summary","allergies":"Allergies and intolerances","problems":"Problem list"}'
  sections='[{"key":"problems","heading":"Problem list","status":"none-known"}]'
></lily-international-patient-summary>
```
