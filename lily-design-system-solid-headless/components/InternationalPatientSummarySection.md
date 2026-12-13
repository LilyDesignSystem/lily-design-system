# InternationalPatientSummarySection

One section of an International Patient Summary (HL7 FHIR IPS, ISO 27269): a `<section>` named by its heading, carrying the section's key, LOINC code, status and whether the IPS requires it, as data. Its entries are the consumer's; its status is never blank, and for any status but "known" the consumer's words are shown under the heading. The author's narrative, when given, sits in a `<details>` after the entries. See components/international-patient-summary-section/index.md.
