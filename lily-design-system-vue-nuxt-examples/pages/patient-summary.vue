<script setup lang="ts">
// International Patient Summary (spec/healthcare-ui items 9 and 21, P27-T9), ported from the SvelteKit reference: the three
// sections the IPS requires (allergies, medication summary, problems), each with its own record list; a required section with no
// data says why, never an empty space. Coded values show on request. The patient banner is the summary's own: two patients with
// similar names, and everything on the page is one patient's. A switch drops a results request still running, so a late answer
// is never shown under another patient. An unknown key, or an old ?nhs= address, opens no one (P53-T1). Each record says why its
// allergy list is empty (P59-T1). e2e/patient-summary.spec.ts checks it.
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { ageParts, formatPartialDate, formatQuantity } from "~/components/clinical-format";
import { DEMO_PATIENTS, demoPatient, demoPatientName } from "~/lib/demo-patients";

const route = useRoute();
const router = useRouter();
const locale = "en-GB";
// The document's own language, from Composition.language; it can differ from the interface's.
const documentLanguage = "en";
const today = "2026-11-25";
const patients = DEMO_PATIENTS.map((p) => ({ ...p, id: p.key, name: demoPatientName(p) }));

const requestedKey = computed(() => {
    const value = route.query.patient;
    return typeof value === "string" ? value : null;
});
// An address from before the keys (?nhs=…) is treated as unknown too, never as the bare demo default.
const unknownKey = computed(
    () =>
        "nhs" in route.query ||
        (requestedKey.value !== null && demoPatient(requestedKey.value) === undefined),
);
const patientId = ref(demoPatient(requestedKey.value)?.key ?? patients[0].id);
const patient = computed(() => patients.find((p) => p.id === patientId.value) ?? patients[0]);
const showCodes = ref(false);
const switched = ref("");
// A press before the page's script is ready would be lost without a word, so the controls wait for it.
const ready = ref(false);
onMounted(() => (ready.value = true));

const ageWords = (born: string) =>
    ageParts(born, today)
        .map((part) => `${part.value} ${part.unit}`)
        .join(" ");

// A section the service could not load is "unavailable" in words, with a way to try again. The failure on page load is not
// announced; the outcome of a retry, which the person asked for, is.
const results = ref<"unavailable" | "known">("unavailable");
const resultsFor = ref("");
const resultsText = ref("");
const resultsStatus = ref("");
let request: ReturnType<typeof setTimeout> | undefined;
onUnmounted(() => clearTimeout(request));

function resetResults() {
    clearTimeout(request);
    results.value = "unavailable";
    resultsFor.value = "";
    resultsText.value = "";
    resultsStatus.value = "";
}

function retryResults() {
    // The answer belongs to the patient it was asked for, whoever is on screen when it comes.
    const asked = patient.value;
    resultsStatus.value = `Loading results for ${asked.name}`;
    clearTimeout(request);
    request = setTimeout(() => {
        if (asked.id !== patientId.value) return;
        results.value = "known";
        resultsFor.value = asked.id;
        resultsText.value = asked.result;
        resultsStatus.value = "Results loaded";
    }, 600);
}

function switchPatient() {
    resetResults();
    switched.value = `Now showing ${patient.value.name}, born ${formatPartialDate(patient.value.born, locale)}`;
    // The address follows the switch, so a reload or a shared link opens the patient on screen.
    router.replace({ query: { ...route.query, patient: patientId.value } });
}

// A new key in the address (a link, Back or Forward to another patient's page) opens that patient, with the same reset.
watch(requestedKey, (key) => {
    const wanted = demoPatient(key);
    if (!wanted || wanted.key === patientId.value) return;
    resetResults();
    patientId.value = wanted.key;
});

// Each record says why its allergy list is empty (P59-T1).
const allergyWords = {
    "none-known": "No known allergies",
    "not-recorded": "Allergies not recorded",
    unavailable: "Allergy record unavailable. This does not mean there are none.",
} as const;
const allergyStatus = computed(() => patient.value.allergies.status);
const allergyLabel = computed(() =>
    patient.value.allergies.status === "known"
        ? "Known allergies"
        : allergyWords[patient.value.allergies.status],
);

const sections = [
    { key: "allergies", heading: "Allergies and intolerances" },
    { key: "medications", heading: "Medication summary" },
    { key: "problems", heading: "Problems", status: "not-recorded" as const },
    { key: "results", heading: "Results" },
];

useHead({ title: "Patient summary — Lily Design System" });
</script>

<template>
    <Header label="Site header">
        <div class="page-wrapper">
            <h1>Patient summary</h1>
        </div>
    </Header>

    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>

        <p>
            A patient summary in the shape of the International Patient Summary: allergies,
            medicines and problems, each always present, with a reason when it has nothing to show.
        </p>

        <template v-if="unknownKey">
            <h2>No patient record</h2>
            <p class="patient-summary-not-found">
                This link does not name a patient. <a href="/find-patient">Find a patient</a> and
                choose them from the results.
            </p>
        </template>
        <template v-else>
            <p class="patient-summary-switch">
                <label for="patient-summary-patient">Patient</label>
                <select
                    id="patient-summary-patient"
                    v-model="patientId"
                    class="select"
                    :disabled="!ready"
                    @change="switchPatient"
                >
                    <option
                        v-for="p in patients"
                        :key="p.id"
                        :value="p.id"
                    >
                        {{ p.name }}, born {{ formatPartialDate(p.born, locale) }}
                    </option>
                </select>
            </p>
            <p
                class="patient-summary-switched"
                role="status"
            >
                {{ switched }}
            </p>

            <ToggleButton
                v-model:pressed="showCodes"
                label="Show codes"
                >Show codes</ToggleButton
            >

            <InternationalPatientSummary
                :key="patient.id"
                label="Patient summary"
                contents-label="Contents"
                omitted-label="Section missing from document"
                :required-headings="{
                    medications: 'Medication summary',
                    allergies: 'Allergies and intolerances',
                    problems: 'Problems',
                }"
                :sections="sections"
                :lang="documentLanguage"
            >
                <template #banner>
                    <section
                        class="patient-banner"
                        :aria-label="`Patient details: ${patient.name}`"
                    >
                        <dl>
                            <div>
                                <dt>Name</dt>
                                <dd>{{ patient.name }}</dd>
                            </div>
                            <div>
                                <dt>Born</dt>
                                <dd>
                                    <time :datetime="patient.born">{{
                                        formatPartialDate(patient.born, locale)
                                    }}</time>
                                    (<AgeView :value="ageWords(patient.born)" />)
                                </dd>
                            </div>
                            <div>
                                <dt>NHS No.</dt>
                                <dd>
                                    <EnglandNationalHealthServiceNumberView
                                        :value="patient.number"
                                    />
                                </dd>
                            </div>
                        </dl>
                    </section>
                </template>

                <InternationalPatientSummarySection
                    section="allergies"
                    heading="Allergies and intolerances"
                    :status="allergyStatus"
                    :status-label="allergyStatus === 'known' ? undefined : allergyLabel"
                    status-placement="list"
                >
                    <AllergyRecordList
                        :status="allergyStatus"
                        :status-label="allergyLabel"
                    >
                        <AllergyRecordListItem
                            v-for="allergy in patient.allergies.entries"
                            :key="allergy.substance"
                            :substance="allergy.substance"
                            :reaction="allergy.reaction"
                            :severity="allergy.severity?.value"
                            :severity-label="allergy.severity?.label"
                            :criticality="allergy.criticality?.value"
                            :criticality-label="allergy.criticality?.label"
                            :verification-status="allergy.verification?.value"
                            :verification-status-label="allergy.verification?.label"
                            :updated="allergy.updated?.date"
                            :updated-label="allergy.updated?.label"
                        >
                            <span
                                class="patient-summary-code"
                                :hidden="!showCodes"
                                ><code>{{ allergy.code }}</code></span
                            >
                        </AllergyRecordListItem>
                    </AllergyRecordList>
                </InternationalPatientSummarySection>

                <InternationalPatientSummarySection
                    section="medications"
                    heading="Medication summary"
                >
                    <MedicationRecordList
                        status="known"
                        status-label="Current medicines"
                    >
                        <MedicationRecordListItem
                            v-for="medicine in patient.medicines"
                            :key="medicine.code"
                            status="active"
                            status-label="Active"
                        >
                            <MedicationView
                                :name-segments="medicine.segments"
                                :strength="formatQuantity(medicine.strength, 'mg', locale)"
                                :form="medicine.form"
                                :route="medicine.route"
                                :frequency="medicine.frequency"
                            />
                            <span
                                class="patient-summary-code"
                                :hidden="!showCodes"
                                ><code>{{ medicine.code }}</code></span
                            >
                        </MedicationRecordListItem>
                    </MedicationRecordList>
                </InternationalPatientSummarySection>

                <InternationalPatientSummarySection
                    section="problems"
                    heading="Problems"
                    status="not-recorded"
                    status-label="Not recorded"
                    narrative-label="Narrative from the document"
                    narrative-open
                >
                    <ProblemRecordList
                        status="not-recorded"
                        status-label="No information about current problems is available"
                    />
                    <template #narrative>
                        <p>No problems were recorded at the last review.</p>
                    </template>
                </InternationalPatientSummarySection>

                <InternationalPatientSummarySection
                    section="results"
                    heading="Results"
                    :status="results"
                    :status-label="results === 'unavailable' ? 'Unavailable' : undefined"
                >
                    <template v-if="results === 'unavailable'">
                        <p>
                            The results service did not answer, so results cannot be shown. This
                            does not mean there are none.
                        </p>
                        <button
                            type="button"
                            class="button"
                            :disabled="!ready"
                            @click="retryResults"
                        >
                            Try again
                        </button>
                    </template>
                    <p
                        v-else
                        :data-results-for="resultsFor"
                    >
                        {{ resultsText }}
                    </p>
                    <p
                        class="patient-summary-results-status"
                        role="status"
                    >
                        {{ resultsStatus }}
                    </p>
                </InternationalPatientSummarySection>

                <template #details>
                    <h2>About this document</h2>
                    <dl>
                        <dt>Date</dt>
                        <dd><time datetime="2026-11-03">3 November 2026</time></dd>
                        <dt>Author</dt>
                        <dd>Example General Practice</dd>
                        <dt>IPS version</dt>
                        <dd>2.0.1</dd>
                    </dl>
                </template>
            </InternationalPatientSummary>
        </template>
    </main>
</template>
