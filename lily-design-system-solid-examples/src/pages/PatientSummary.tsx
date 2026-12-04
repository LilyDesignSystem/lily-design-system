import type { JSX } from "@solidjs/web";
import { useLocation, useNavigate } from "@solidjs/router";
import { For, Show, createSignal, onCleanup } from "solid-js";
import {
    AgeView,
    AllergyRecordList,
    AllergyRecordListItem,
    BackLink,
    InternationalPatientSummary,
    InternationalPatientSummarySection,
    MedicationRecordList,
    MedicationRecordListItem,
    MedicationView,
    ProblemRecordList,
    ToggleButton,
    ageParts,
    formatPartialDate,
    formatQuantity,
} from "@lilydesignsystem/solid-headless";
import { EnglandNationalHealthServiceNumberView } from "@lilydesignsystem/solid-headless-identifiers";
import { DEMO_PATIENTS, demoPatient, demoPatientName } from "../lib/demo-patients";

// International Patient Summary (spec/healthcare-ui items 9 and 21, P27-T9), ported from the SvelteKit reference as in the React
// app. The three sections the IPS requires (allergies, medication summary, problems), each with its own record list; a required
// section with no data says why, never an empty space. Coded values show on request. The patient banner is the summary's own: two
// patients with similar names, and everything on the page is one patient's. A switch drops a results request still running, so a
// late answer is never shown under another patient. An unknown key, or an old ?nhs= address, opens no one (P53-T1). Each record
// says why its allergy list is empty (P59-T1). This app renders in the browser only and remounts the page for each address, so
// the patient comes from the router's address. e2e/patient-summary.spec.ts checks it.

const locale = "en-GB";
const today = "2026-11-25";
const patients = DEMO_PATIENTS.map((p) => ({ ...p, id: p.key, name: demoPatientName(p) }));
type Patient = (typeof patients)[number];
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

function Summary(props: { patient: Patient; showCodes: boolean }): JSX.Element {
    const patient = props.patient;
    const allergyStatus = patient.allergies.status;
    const allergyLabel =
        allergyStatus === "known" ? "Known allergies" : allergyWords[allergyStatus];
    // A section the service could not load is "unavailable" in words, with a way to try again. The failure on page load is not
    // announced; the outcome of a retry, which the person asked for, is. This summary is the patient's own: a switch replaces it,
    // and a request still running for the patient before is dropped with it.
    const [results, setResults] = createSignal<"unavailable" | "known">("unavailable");
    const [resultsText, setResultsText] = createSignal("");
    const [resultsStatus, setResultsStatus] = createSignal("");
    let request: ReturnType<typeof setTimeout> | undefined;
    onCleanup(() => clearTimeout(request));

    function retryResults() {
        setResultsStatus(`Loading results for ${patient.name}`);
        clearTimeout(request);
        request = setTimeout(() => {
            setResults("known");
            setResultsText(patient.result);
            setResultsStatus("Results loaded");
        }, 600);
    }

    return (
        <InternationalPatientSummary
            label="Patient summary"
            contentsLabel="Contents"
            omittedLabel="Section missing from document"
            requiredHeadings={{
                medications: "Medication summary",
                allergies: "Allergies and intolerances",
                problems: "Problems",
            }}
            sections={sections}
            lang="en"
            banner={
                <section
                    class="patient-banner"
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
                                <time datetime={patient.born}>
                                    {formatPartialDate(patient.born, locale)}
                                </time>{" "}
                                (
                                <AgeView value={ageWords(patient.born)} />)
                            </dd>
                        </div>
                        <div>
                            <dt>NHS No.</dt>
                            <dd>
                                <EnglandNationalHealthServiceNumberView value={patient.number} />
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
                            <time datetime="2026-11-03">3 November 2026</time>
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
                    <For each={patient.allergies.entries}>
                        {(allergy) => (
                            <AllergyRecordListItem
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
                                    class="patient-summary-code"
                                    hidden={!props.showCodes}
                                >
                                    <code>{allergy.code}</code>
                                </span>
                            </AllergyRecordListItem>
                        )}
                    </For>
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
                    <For each={patient.medicines}>
                        {(medicine) => (
                            <MedicationRecordListItem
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
                                    class="patient-summary-code"
                                    hidden={!props.showCodes}
                                >
                                    <code>{medicine.code}</code>
                                </span>
                            </MedicationRecordListItem>
                        )}
                    </For>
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
                status={results()}
                statusLabel={results() === "unavailable" ? "Unavailable" : undefined}
            >
                <Show
                    when={results() === "known"}
                    fallback={
                        <>
                            <p>
                                The results service did not answer, so results cannot be shown. This
                                does not mean there are none.
                            </p>
                            <button
                                type="button"
                                class="button"
                                onClick={retryResults}
                            >
                                Try again
                            </button>
                        </>
                    }
                >
                    <p data-results-for={patient.id}>{resultsText()}</p>
                </Show>
                <p
                    class="patient-summary-results-status"
                    role="status"
                >
                    {resultsStatus()}
                </p>
            </InternationalPatientSummarySection>
        </InternationalPatientSummary>
    );
}

export default function PatientSummary(): JSX.Element {
    // The address is the one source of which patient is open: the router's location, read reactively, so a link, Back or Forward
    // to another patient's page opens that patient, and a switch replaces the address.
    const location = useLocation();
    const navigate = useNavigate();
    const params = () => new URLSearchParams(location.search);
    const requestedKey = () => params().get("patient");
    // An address from before the keys (?nhs=…) is treated as unknown too, never as the bare demo default.
    const unknownKey = () =>
        params().has("nhs") ||
        (requestedKey() !== null && demoPatient(requestedKey()) === undefined);
    const patientId = () => demoPatient(requestedKey())?.key ?? patients[0].id;
    const patient = () => patients.find((p) => p.id === patientId()) ?? patients[0];
    const [showCodes, setShowCodes] = createSignal(false);
    const [switched, setSwitched] = createSignal("");

    function switchPatient(id: string) {
        const next = patients.find((p) => p.id === id) ?? patients[0];
        setSwitched(`Now showing ${next.name}, born ${formatPartialDate(next.born, locale)}`);
        // The address follows the switch, so a reload or a shared link opens the patient on screen.
        navigate(`/patient-summary?patient=${next.id}`, { replace: true });
    }

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Patient summary</h1>
            <p>
                A patient summary in the shape of the International Patient Summary: allergies,
                medicines and problems, each always present, with a reason when it has nothing to
                show.
            </p>
            <Show
                when={!unknownKey()}
                fallback={
                    <>
                        <h2>No patient record</h2>
                        <p class="patient-summary-not-found">
                            This link does not name a patient.{" "}
                            <a href="/find-patient">Find a patient</a> and choose them from the
                            results.
                        </p>
                    </>
                }
            >
                <p class="patient-summary-switch">
                    <label for="patient-summary-patient">Patient</label>
                    <select
                        id="patient-summary-patient"
                        class="select"
                        value={patientId()}
                        onChange={(e) => switchPatient(e.currentTarget.value)}
                    >
                        <For each={patients}>
                            {(p) => (
                                <option value={p.id}>
                                    {p.name}, born {formatPartialDate(p.born, locale)}
                                </option>
                            )}
                        </For>
                    </select>
                </p>
                <p
                    class="patient-summary-switched"
                    role="status"
                >
                    {switched()}
                </p>
                <ToggleButton
                    label="Show codes"
                    pressed={showCodes()}
                    onChange={setShowCodes}
                >
                    Show codes
                </ToggleButton>
                {/* Keyed on the patient: a switch replaces the whole summary, with its results request. */}
                <Show
                    when={patient()}
                    keyed
                >
                    {(p) => (
                        <Summary
                            patient={p}
                            showCodes={showCodes()}
                        />
                    )}
                </Show>
            </Show>
        </main>
    );
}
