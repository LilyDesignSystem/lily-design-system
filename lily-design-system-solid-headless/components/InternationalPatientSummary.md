# InternationalPatientSummary

An International Patient Summary (HL7 FHIR IPS, ISO 27269) laid out for a clinician: an `<article>` holding the patient banner, a contents navigation, the sections and the document's details. Structure only: Lily parses no FHIR. The root takes the sections as plain data too, and adds each missing required section (medications, allergies, problems) with the consumer's heading and omittedLabel, after the given sections, with a contents link to it. See components/international-patient-summary/index.md.
