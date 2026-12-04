import {
    ChangeDetectionStrategy,
    Component,
    OnDestroy,
    OnInit,
    computed,
    effect,
    inject,
    signal,
    untracked,
} from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router } from "@angular/router";
import { BackLink } from "../components/BackLink";
import { ToggleButton } from "../components/ToggleButton";
import { InternationalPatientSummary } from "../components/InternationalPatientSummary";
import { InternationalPatientSummarySection } from "../components/InternationalPatientSummarySection";
import { AllergyRecordList } from "../components/AllergyRecordList";
import { AllergyRecordListItem } from "../components/AllergyRecordListItem";
import { MedicationRecordList } from "../components/MedicationRecordList";
import { MedicationRecordListItem } from "../components/MedicationRecordListItem";
import { MedicationView } from "../components/MedicationView";
import { ProblemRecordList } from "../components/ProblemRecordList";
import { AgeView } from "../components/AgeView";
import { EnglandNationalHealthServiceNumberView } from "../components/EnglandNationalHealthServiceNumberView";
import { ageParts, formatPartialDate, formatQuantity } from "../components/clinical-format";
import { DEMO_PATIENTS, demoPatient, demoPatientName } from "../lib/demo-patients";

// International Patient Summary (spec/healthcare-ui items 9 and 21, P27-T9), ported from the SvelteKit reference: the three
// sections the IPS requires, each with its own record list; a required section with no data says why, never an empty space.
// Coded values show on request. The patient banner is the summary's own: two patients with similar names, and everything on the
// page is one patient's. A switch drops a results request still running, so a late answer is never shown under another patient.
// An unknown key, or an old ?nhs= address, opens no one (P53-T1). Each record says why its allergy list is empty (P59-T1).
// e2e/patient-summary.spec.ts checks it.

const locale = "en-GB";
const today = "2026-11-25";
const patients = DEMO_PATIENTS.map((p) => ({ ...p, id: p.key, name: demoPatientName(p) }));
type Patient = (typeof patients)[number];
const allergyWords = {
    "none-known": "No known allergies",
    "not-recorded": "Allergies not recorded",
    unavailable: "Allergy record unavailable. This does not mean there are none.",
} as const;

@Component({
    selector: "lily-patient-summary-page",
    standalone: true,
    imports: [
        BackLink,
        ToggleButton,
        InternationalPatientSummary,
        InternationalPatientSummarySection,
        AllergyRecordList,
        AllergyRecordListItem,
        MedicationRecordList,
        MedicationRecordListItem,
        MedicationView,
        ProblemRecordList,
        AgeView,
        EnglandNationalHealthServiceNumberView,
    ],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Patient summary</h1>
            <p>
                A patient summary in the shape of the International Patient Summary: allergies, medicines and problems,
                each always present, with a reason when it has nothing to show.
            </p>
            @if (unknownKey()) {
                <h2>No patient record</h2>
                <p class="patient-summary-not-found">
                    This link does not name a patient. <a href="/find-patient">Find a patient</a> and choose them from the
                    results.
                </p>
            } @else {
                <p class="patient-summary-switch">
                    <label for="patient-summary-patient">Patient</label>
                    <select
                        id="patient-summary-patient"
                        class="select"
                        [value]="patientId()"
                        [disabled]="!ready()"
                        (change)="switchPatient($any($event.target).value)"
                    >
                        @for (p of patients; track p.id) {
                            <option [value]="p.id" [selected]="p.id === patientId()">{{ p.name }}, born {{ born(p.born) }}</option>
                        }
                    </select>
                </p>
                <p class="patient-summary-switched" role="status">{{ switched() }}</p>

                <lily-toggle-button label="Show codes" [(pressed)]="showCodes">Show codes</lily-toggle-button>

                @for (p of [patient()]; track p.id) {
                    <lily-international-patient-summary
                        label="Patient summary"
                        contentsLabel="Contents"
                        omittedLabel="Section missing from document"
                        [requiredHeadings]="requiredHeadings"
                        [sections]="sections"
                        lang="en"
                    >
                        <section banner class="patient-banner" [attr.aria-label]="'Patient details: ' + p.name">
                            <dl>
                                <div><dt>Name</dt><dd>{{ p.name }}</dd></div>
                                <div>
                                    <dt>Born</dt>
                                    <dd>
                                        <time [attr.datetime]="p.born">{{ born(p.born) }}</time>
                                        (<lily-age-view [value]="ageWords(p.born)" />)
                                    </dd>
                                </div>
                                <div>
                                    <dt>NHS No.</dt>
                                    <dd><lily-england-national-health-service-number-view [value]="p.number" /></dd>
                                </div>
                            </dl>
                        </section>

                        <lily-international-patient-summary-section
                            section="allergies"
                            heading="Allergies and intolerances"
                            [status]="p.allergies.status"
                            [statusLabel]="p.allergies.status === 'known' ? '' : allergyLabel(p)"
                            statusPlacement="list"
                        >
                            <lily-allergy-record-list [status]="p.allergies.status" [statusLabel]="allergyLabel(p)">
                                @for (allergy of p.allergies.entries; track allergy.substance) {
                                    <li
                                        lily-allergy-record-list-item
                                        [substance]="allergy.substance"
                                        [reaction]="allergy.reaction"
                                        [severity]="allergy.severity?.value"
                                        [severityLabel]="allergy.severity?.label"
                                        [criticality]="allergy.criticality?.value"
                                        [criticalityLabel]="allergy.criticality?.label"
                                        [verificationStatus]="allergy.verification?.value"
                                        [verificationStatusLabel]="allergy.verification?.label"
                                        [updated]="allergy.updated?.date"
                                        [updatedLabel]="allergy.updated?.label"
                                    >
                                        <span class="patient-summary-code" [hidden]="!showCodes()"><code>{{ allergy.code }}</code></span>
                                    </li>
                                }
                            </lily-allergy-record-list>
                        </lily-international-patient-summary-section>

                        <lily-international-patient-summary-section section="medications" heading="Medication summary">
                            <lily-medication-record-list status="known" statusLabel="Current medicines">
                                @for (medicine of p.medicines; track medicine.code) {
                                    <li lily-medication-record-list-item status="active" statusLabel="Active">
                                        <lily-medication-view
                                            [nameSegments]="medicine.segments"
                                            [strength]="strength(medicine.strength)"
                                            [form]="medicine.form"
                                            [route]="medicine.route"
                                            [frequency]="medicine.frequency"
                                        />
                                        <span class="patient-summary-code" [hidden]="!showCodes()"><code>{{ medicine.code }}</code></span>
                                    </li>
                                }
                            </lily-medication-record-list>
                        </lily-international-patient-summary-section>

                        <lily-international-patient-summary-section
                            section="problems"
                            heading="Problems"
                            status="not-recorded"
                            statusLabel="Not recorded"
                            narrativeLabel="Narrative from the document"
                            [narrativeOpen]="true"
                        >
                            <lily-problem-record-list
                                status="not-recorded"
                                statusLabel="No information about current problems is available"
                            />
                            <p narrative>No problems were recorded at the last review.</p>
                        </lily-international-patient-summary-section>

                        <lily-international-patient-summary-section
                            section="results"
                            heading="Results"
                            [status]="results()"
                            [statusLabel]="results() === 'unavailable' ? 'Unavailable' : ''"
                        >
                            @if (results() === "unavailable") {
                                <p>
                                    The results service did not answer, so results cannot be shown. This does not mean
                                    there are none.
                                </p>
                                <button type="button" class="button" [disabled]="!ready()" (click)="retryResults()">
                                    Try again
                                </button>
                            } @else {
                                <p [attr.data-results-for]="resultsFor()">{{ resultsText() }}</p>
                            }
                            <p class="patient-summary-results-status" role="status">{{ resultsStatus() }}</p>
                        </lily-international-patient-summary-section>

                        <div details>
                            <h2>About this document</h2>
                            <dl>
                                <dt>Date</dt>
                                <dd><time datetime="2026-11-03">3 November 2026</time></dd>
                                <dt>Author</dt>
                                <dd>Example General Practice</dd>
                                <dt>IPS version</dt>
                                <dd>2.0.1</dd>
                            </dl>
                        </div>
                    </lily-international-patient-summary>
                }
            }
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class PatientSummaryPage implements OnInit, OnDestroy {
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly query = toSignal(this.route.queryParamMap, {
        initialValue: this.route.snapshot.queryParamMap,
    });

    readonly patients = patients;
    readonly requiredHeadings = {
        medications: "Medication summary",
        allergies: "Allergies and intolerances",
        problems: "Problems",
    };
    readonly sections = [
        { key: "allergies", heading: "Allergies and intolerances" },
        { key: "medications", heading: "Medication summary" },
        { key: "problems", heading: "Problems", status: "not-recorded" as const },
        { key: "results", heading: "Results" },
    ];

    readonly requestedKey = computed(() => this.query().get("patient"));
    // An address from before the keys (?nhs=…) is treated as unknown too, never as the bare demo default.
    readonly unknownKey = computed(
        () =>
            this.query().has("nhs") ||
            (this.requestedKey() !== null && demoPatient(this.requestedKey()) === undefined),
    );
    readonly patientId = signal(
        demoPatient(this.route.snapshot.queryParamMap.get("patient"))?.key ?? patients[0].id,
    );
    readonly patient = computed<Patient>(
        () => patients.find((p) => p.id === this.patientId()) ?? patients[0],
    );
    readonly showCodes = signal(false);
    readonly switched = signal("");
    // A press before the page's script is ready would be lost without a word, so the controls wait for it.
    readonly ready = signal(false);

    // A section the service could not load is "unavailable" in words, with a way to try again. The failure on page load is
    // not announced; the outcome of a retry, which the person asked for, is.
    readonly results = signal<"unavailable" | "known">("unavailable");
    readonly resultsFor = signal("");
    readonly resultsText = signal("");
    readonly resultsStatus = signal("");
    private request: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        // A new key in the address (a link, Back or Forward to another patient's page) opens that patient, with the same reset.
        effect(() => {
            const wanted = demoPatient(this.requestedKey());
            untracked(() => {
                if (!wanted || wanted.key === this.patientId()) return;
                this.resetResults();
                this.patientId.set(wanted.key);
            });
        });
    }

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    ngOnDestroy() {
        clearTimeout(this.request);
    }

    born(date: string) {
        return formatPartialDate(date, locale);
    }

    strength(value: number) {
        return formatQuantity(value, "mg", locale);
    }

    ageWords(born: string) {
        return ageParts(born, today)
            .map((part) => `${part.value} ${part.unit}`)
            .join(" ");
    }

    allergyLabel(p: Patient) {
        return p.allergies.status === "known"
            ? "Known allergies"
            : allergyWords[p.allergies.status];
    }

    private resetResults() {
        clearTimeout(this.request);
        this.results.set("unavailable");
        this.resultsFor.set("");
        this.resultsText.set("");
        this.resultsStatus.set("");
    }

    retryResults() {
        // The answer belongs to the patient it was asked for, whoever is on screen when it comes.
        const asked = this.patient();
        this.resultsStatus.set(`Loading results for ${asked.name}`);
        clearTimeout(this.request);
        this.request = setTimeout(() => {
            if (asked.id !== this.patientId()) return;
            this.results.set("known");
            this.resultsFor.set(asked.id);
            this.resultsText.set(asked.result);
            this.resultsStatus.set("Results loaded");
        }, 600);
    }

    switchPatient(id: string) {
        this.resetResults();
        this.patientId.set(id);
        const p = this.patient();
        this.switched.set(`Now showing ${p.name}, born ${this.born(p.born)}`);
        // The address follows the switch, so a reload or a shared link opens the patient on screen.
        void this.router.navigate([], {
            queryParams: { patient: id },
            queryParamsHandling: "merge",
            replaceUrl: true,
        });
    }
}
