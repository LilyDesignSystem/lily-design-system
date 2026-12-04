"use client";

// International Patient Summary (spec/healthcare-ui items 9 and 21, P27-T9), ported from the SvelteKit reference
// (lily-design-system-svelte-sveltekit-examples/src/routes/patient-summary). The three sections the IPS requires (allergies,
// medication summary, problems), each with its own record list; a required section with no data says why, never an empty
// space. Coded values show on request. The patient banner is the summary's own: two patients with similar names, and
// everything on the page is one patient's. A switch drops a results request still running, so a late answer is never shown
// under another patient. An unknown key, or an old ?nhs= address, opens no one (P53-T1). Each record says why its allergy
// list is empty (P59-T1). e2e/patient-summary.spec.ts checks it.

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import BackLink from "@lily/BackLink";
import AllergyRecordList from "@lily/AllergyRecordList";
import AllergyRecordListItem from "@lily/AllergyRecordListItem";
import MedicationRecordList from "@lily/MedicationRecordList";
import MedicationRecordListItem from "@lily/MedicationRecordListItem";
import MedicationView from "@lily/MedicationView";
import ProblemRecordList from "@lily/ProblemRecordList";
import ToggleButton from "@lily/ToggleButton";
import InternationalPatientSummary from "@lily/InternationalPatientSummary";
import InternationalPatientSummarySection from "@lily/InternationalPatientSummarySection";
import AgeView from "@lily/AgeView";
import EnglandNationalHealthServiceNumberView from "@lily/EnglandNationalHealthServiceNumberView";
import { ageParts, formatPartialDate, formatQuantity } from "@lily/clinical-format";
import { DEMO_PATIENTS, demoPatient, demoPatientName } from "@/lib/demo-patients";

const locale = "en-GB";
// The document's own language, from Composition.language; it can differ from the interface's.
const documentLanguage = "en";
const today = "2026-11-25";
const patients = DEMO_PATIENTS.map((p) => ({ ...p, id: p.key, name: demoPatientName(p) }));

const ageWords = (born: string) =>
    ageParts(born, today)
        .map((part) => `${part.value} ${part.unit}`)
        .join(" ");

const allergyWords = {
    "none-known": "No known allergies",
    "not-recorded": "Allergies not recorded",
    unavailable: "Allergy record unavailable. This does not mean there are none.",
} as const;

const sections = [
    { key: "allergies", heading: "Allergies and intolerances" },
    { key: "medications", heading: "Medication summary" },
    { key: "problems", heading: "Problems", status: "not-recorded" as const },
    { key: "results", heading: "Results" },
];

function PatientSummary() {
    const params = useSearchParams();
    const requestedKey = params.get("patient");
    // An address from before the keys (?nhs=…) is treated as unknown too, never as the bare demo default.
    const unknownKey =
        params.has("nhs") || (requestedKey !== null && demoPatient(requestedKey) === undefined);

    const [patientId, setPatientId] = useState(demoPatient(requestedKey)?.key ?? patients[0].id);
    const patient = patients.find((p) => p.id === patientId) ?? patients[0];
    const [showCodes, setShowCodes] = useState(false);
    const [switched, setSwitched] = useState("");
    // A press before the page's script is ready would be lost without a word, so the controls wait for it.
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);

    // A section the service could not load is "unavailable" in words, with a way to try again. The failure on page load is
    // not announced; the outcome of a retry, which the person asked for, is.
    const [results, setResults] = useState<"unavailable" | "known">("unavailable");
    const [resultsFor, setResultsFor] = useState("");
    const [resultsText, setResultsText] = useState("");
    const [resultsStatus, setResultsStatus] = useState("");
    const request = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const current = useRef(patientId);
    current.current = patientId;

    function resetResults() {
        clearTimeout(request.current);
        setResults("unavailable");
        setResultsFor("");
        setResultsText("");
        setResultsStatus("");
    }

    function retryResults() {
        // The answer belongs to the patient it was asked for, whoever is on screen when it comes.
        const asked = patient;
        setResultsStatus(`Loading results for ${asked.name}`);
        clearTimeout(request.current);
        request.current = setTimeout(() => {
            if (asked.id !== current.current) return;
            setResults("known");
            setResultsFor(asked.id);
            setResultsText(asked.result);
            setResultsStatus("Results loaded");
        }, 600);
    }

    function switchPatient(id: string) {
        const next = patients.find((p) => p.id === id) ?? patients[0];
        resetResults();
        setPatientId(next.id);
        setSwitched(`Now showing ${next.name}, born ${formatPartialDate(next.born, locale)}`);
        // The address follows the switch, so a reload or a shared link opens the patient on screen.
        const url = new URL(window.location.href);
        url.searchParams.set("patient", next.id);
        window.history.replaceState(null, "", url);
    }

    // A new key in the address (a link, Back or Forward to another patient's page) opens that patient, with the same reset.
    useEffect(() => {
        const wanted = demoPatient(requestedKey);
        if (!wanted || wanted.key === current.current) return;
        resetResults();
        setPatientId(wanted.key);
    }, [requestedKey]);

    useEffect(() => () => clearTimeout(request.current), []);

    const allergyStatus = patient.allergies.status;
    const allergyLabel =
        allergyStatus === "known" ? "Known allergies" : allergyWords[allergyStatus];

    if (unknownKey)
        return (
            <>
                <h2>No patient record</h2>
                <p className="patient-summary-not-found">
                    This link does not name a patient. <a href="/find-patient">Find a patient</a>{" "}
                    and choose them from the results.
                </p>
            </>
        );

    return (
        <>
            <p className="patient-summary-switch">
                <label htmlFor="patient-summary-patient">Patient</label>
                <select
                    id="patient-summary-patient"
                    className="select"
                    value={patientId}
                    disabled={!ready}
                    onChange={(e) => switchPatient(e.currentTarget.value)}
                >
                    {patients.map((p) => (
                        <option
                            key={p.id}
                            value={p.id}
                        >
                            {p.name}, born {formatPartialDate(p.born, locale)}
                        </option>
                    ))}
                </select>
            </p>
            <p
                className="patient-summary-switched"
                role="status"
            >
                {switched}
            </p>

            <ToggleButton
                label="Show codes"
                pressed={showCodes}
                onChange={setShowCodes}
            >
                Show codes
            </ToggleButton>

            <InternationalPatientSummary
                key={patient.id}
                label="Patient summary"
                contentsLabel="Contents"
                omittedLabel="Section missing from document"
                requiredHeadings={{
                    medications: "Medication summary",
                    allergies: "Allergies and intolerances",
                    problems: "Problems",
                }}
                sections={sections}
                lang={documentLanguage}
                banner={
                    <section
                        className="patient-banner"
                        aria-label={`Patient details: ${patient.name}`}
                    >
                        <dl>
                            <div>
                                <dt>Name</dt>
                                <dd>{patient.name}</dd>
                            </div>
                            <div>
                                <dt>Born</dt>
                                <dd>
                                    <time dateTime={patient.born}>
                                        {formatPartialDate(patient.born, locale)}
                                    </time>{" "}
                                    (
                                    <AgeView value={ageWords(patient.born)} />)
                                </dd>
                            </div>
                            <div>
                                <dt>NHS No.</dt>
                                <dd>
                                    <EnglandNationalHealthServiceNumberView
                                        value={patient.number}
                                    />
                                </dd>
                            </div>
                        </dl>
                    </section>
                }
                details={
                    <>
                        <h2>About this document</h2>
                        <dl>
                            <dt>Date</dt>
                            <dd>
                                <time dateTime="2026-11-03">3 November 2026</time>
                            </dd>
                            <dt>Author</dt>
                            <dd>Example General Practice</dd>
                            <dt>IPS version</dt>
                            <dd>2.0.1</dd>
                        </dl>
                    </>
                }
            >
                <InternationalPatientSummarySection
                    section="allergies"
                    heading="Allergies and intolerances"
                    status={allergyStatus}
                    statusLabel={allergyStatus === "known" ? undefined : allergyLabel}
                    statusPlacement="list"
                >
                    <AllergyRecordList
                        status={allergyStatus}
                        statusLabel={allergyLabel}
                    >
                        {patient.allergies.entries.map((allergy) => (
                            <AllergyRecordListItem
                                key={allergy.substance}
                                substance={allergy.substance}
                                reaction={allergy.reaction}
                                severity={allergy.severity?.value}
                                severityLabel={allergy.severity?.label}
                                criticality={allergy.criticality?.value}
                                criticalityLabel={allergy.criticality?.label}
                                verificationStatus={allergy.verification?.value}
                                verificationStatusLabel={allergy.verification?.label}
                                updated={allergy.updated?.date}
                                updatedLabel={allergy.updated?.label}
                            >
                                <span
                                    className="patient-summary-code"
                                    hidden={!showCodes}
                                >
                                    <code>{allergy.code}</code>
                                </span>
                            </AllergyRecordListItem>
                        ))}
                    </AllergyRecordList>
                </InternationalPatientSummarySection>

                <InternationalPatientSummarySection
                    section="medications"
                    heading="Medication summary"
                >
                    <MedicationRecordList
                        status="known"
                        statusLabel="Current medicines"
                    >
                        {patient.medicines.map((medicine) => (
                            <MedicationRecordListItem
                                key={medicine.code}
                                status="active"
                                statusLabel="Active"
                            >
                                <MedicationView
                                    nameSegments={medicine.segments}
                                    strength={formatQuantity(medicine.strength, "mg", locale)}
                                    form={medicine.form}
                                    route={medicine.route}
                                    frequency={medicine.frequency}
                                />
                                <span
                                    className="patient-summary-code"
                                    hidden={!showCodes}
                                >
                                    <code>{medicine.code}</code>
                                </span>
                            </MedicationRecordListItem>
                        ))}
                    </MedicationRecordList>
                </InternationalPatientSummarySection>

                <InternationalPatientSummarySection
                    section="problems"
                    heading="Problems"
                    status="not-recorded"
                    statusLabel="Not recorded"
                    narrativeLabel="Narrative from the document"
                    narrativeOpen
                    narrative={<p>No problems were recorded at the last review.</p>}
                >
                    <ProblemRecordList
                        status="not-recorded"
                        statusLabel="No information about current problems is available"
                    />
                </InternationalPatientSummarySection>

                <InternationalPatientSummarySection
                    section="results"
                    heading="Results"
                    status={results}
                    statusLabel={results === "unavailable" ? "Unavailable" : undefined}
                >
                    {results === "unavailable" ? (
                        <>
                            <p>
                                The results service did not answer, so results cannot be shown. This
                                does not mean there are none.
                            </p>
                            <button
                                type="button"
                                className="button"
                                disabled={!ready}
                                onClick={retryResults}
                            >
                                Try again
                            </button>
                        </>
                    ) : (
                        <p data-results-for={resultsFor}>{resultsText}</p>
                    )}
                    <p
                        className="patient-summary-results-status"
                        role="status"
                    >
                        {resultsStatus}
                    </p>
                </InternationalPatientSummarySection>
            </InternationalPatientSummary>
        </>
    );
}

export default function PatientSummaryPage() {
    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Patient summary</h1>
            <p>
                A patient summary in the shape of the International Patient Summary: allergies,
                medicines and problems, each always present, with a reason when it has nothing to
                show.
            </p>
            <Suspense>
                <PatientSummary />
            </Suspense>
        </main>
    );
}
