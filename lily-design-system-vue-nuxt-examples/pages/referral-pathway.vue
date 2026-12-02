<script setup lang="ts">
// Ported from the SvelteKit reference (lily-design-system-svelte-sveltekit-examples/src/routes), by the same rules.
import { onMounted, ref } from "vue";

// Responsibility through referral, admission and discharge (tasks.md P53-T2). One invented patient's pathway. At every
// step the page names where the patient is, which team is responsible, the next action, who owns it, when it is due and
// when the status last changed; a handoff names the sending and the receiving service. The current bed stays until a
// move is confirmed, so a declined transfer leaves the patient where they are. After discharge an amended result gets a
// follow-up owner, a due time and an outcome; marking results reviewed in bulk leaves the callback visible. A medicines
// reconciliation labels each source and keeps an omitted dose apart from a stopped prescription.
// e2e/referral-pathway.spec.ts checks it.

type Status = {
    stage: string;
    location: string;
    team: string;
    from?: string;
    to?: string;
    next: string;
    owner: string;
    due: string;
    changed: string;
};
// The (simulated) record held by the service; the page shows its last copy until Refresh.
const INITIAL: Status = {
    stage: "Referral returned for more information",
    location: "At home",
    team: "Example Practice (invented), the GP",
    from: "Cardiology, Riverside Hospital (invented)",
    to: "Example Practice (invented)",
    next: "Send the recent blood pressure readings",
    owner: "Dr A Example, GP (invented)",
    due: "5 December 2026",
    changed: "2 December 2026, 10:15",
};
const server = ref<Status>({ ...INITIAL });
const shown = ref<Status>({ ...INITIAL });
const refreshedAt = ref("");
const history = ref<string[]>(["2 Dec 10:15: returned by Cardiology for more information"]);
const transferPending = ref(false);
const ready = ref(false);
onMounted(() => (ready.value = true));

function set(next: Status, event: string) {
    server.value = next;
    shown.value = { ...next };
    history.value = [...history.value, event];
}
function refresh() {
    shown.value = { ...server.value };
    refreshedAt.value = "Refreshed: the record is as shown.";
}

function accept() {
    set(
        {
            stage: "Accepted, waiting for a bed",
            location: "At home",
            team: "Cardiology, Riverside Hospital (invented)",
            from: "Example Practice (invented)",
            to: "Cardiology, Riverside Hospital (invented)",
            next: "Offer a bed",
            owner: "Cardiology bed manager (invented)",
            due: "8 December 2026",
            changed: "4 December 2026, 09:00",
        },
        "4 Dec 09:00: resubmitted and accepted by Cardiology",
    );
}
function admit() {
    set(
        {
            stage: "Admitted",
            location: "Ward 4, bed 2, Riverside Hospital (invented)",
            team: "Medical admissions, Ward 4 (invented)",
            next: "Transfer to the cardiology ward when a bed is free",
            owner: "Ward 4 nurse in charge (invented)",
            due: "9 December 2026",
            changed: "8 December 2026, 14:30",
        },
        "8 Dec 14:30: admitted to Ward 4, bed 2",
    );
}
function requestTransfer() {
    transferPending.value = true;
    set(
        {
            ...server.value,
            stage: "Transfer requested; the patient stays in Ward 4, bed 2 until the move is confirmed",
            from: "Medical admissions, Ward 4 (invented)",
            to: "Cardiology, Ward 7 (invented)",
            next: "Ward 7 to accept or decline the transfer",
            owner: "Ward 7 nurse in charge (invented)",
            changed: "9 December 2026, 08:10",
        },
        "9 Dec 08:10: transfer to Ward 7 requested",
    );
}
function decline() {
    transferPending.value = false;
    set(
        {
            stage: "Transfer declined by Ward 7: no cardiology bed",
            location: "Ward 4, bed 2, Riverside Hospital (invented)",
            team: "Medical admissions, Ward 4 (invented)",
            next: "Ask the bed manager for another cardiology bed",
            owner: "Ward 4 nurse in charge (invented)",
            due: "9 December 2026, 12:00",
            changed: "9 December 2026, 09:05",
        },
        "9 Dec 09:05: Ward 7 declined the transfer; still in Ward 4, bed 2",
    );
}
function confirmMove() {
    transferPending.value = false;
    set(
        {
            stage: "Moved",
            location: "Ward 7, bed 5, Riverside Hospital (invented)",
            team: "Cardiology, Ward 7 (invented)",
            from: "Medical admissions, Ward 4 (invented)",
            to: "Cardiology, Ward 7 (invented)",
            next: "Plan discharge",
            owner: "Cardiology registrar (invented)",
            due: "11 December 2026",
            changed: "9 December 2026, 16:40",
        },
        "9 Dec 16:40: moved to Ward 7, bed 5",
    );
}
function discharge() {
    set(
        {
            stage: "Discharged home with a result outstanding",
            location: "At home",
            team: "Cardiology, Riverside Hospital (invented), for the outstanding result",
            from: "Cardiology, Ward 7 (invented)",
            to: "Example Practice (invented)",
            next: "Review the lipid result when it arrives",
            owner: "Cardiology registrar (invented)",
            due: "15 December 2026",
            changed: "11 December 2026, 11:20",
        },
        "11 Dec 11:20: discharged home; lipid result outstanding",
    );
}

// Results after discharge.
type Result = {
    id: string;
    test: string;
    value: string;
    amended?: string;
    reviewedBy?: string;
    followUp?: { owner: string; due: string; outcome: string };
};
const results = ref<Result[]>([
    { id: "r1", test: "Full blood count", value: "Normal (invented)" },
    {
        id: "r2",
        test: "Lipid panel",
        value: "LDL 4.9 mmol/L (invented)",
        amended: "Amended 13 December 2026: was 3.1 mmol/L before a laboratory correction",
        followUp: {
            owner: "Cardiology registrar (invented)",
            due: "16 December 2026",
            outcome: "Not yet: call the patient about starting a statin",
        },
    },
]);
function reviewAll() {
    results.value = results.value.map((r) => ({
        ...r,
        reviewedBy: "Dr B Example (invented), 13 December 2026",
    }));
}

useHead({ title: "Referral pathway — Lily Design System" });
</script>

<template>
    <Header label="Site header">
        <div class="page-wrapper">
            <h1>Referral pathway</h1>
        </div>
    </Header>

    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>
        <p>One invented patient, EXAMPLE, Alexandra, from a GP referral to discharge.</p>

        <h2>Where things stand</h2>
        <dl class="pathway-status">
            <div>
                <dt>Stage</dt>
                <dd data-field="stage">{{ shown.stage }}</dd>
            </div>
            <div>
                <dt>Location</dt>
                <dd data-field="location">{{ shown.location }}</dd>
            </div>
            <div>
                <dt>Responsible team</dt>
                <dd data-field="team">{{ shown.team }}</dd>
            </div>
            <template v-if="shown.from && shown.to">
                <div>
                    <dt>Handoff</dt>
                    <dd data-field="handoff">From {{ shown.from }} to {{ shown.to }}</dd>
                </div>
            </template>
            <div>
                <dt>Next action</dt>
                <dd data-field="next">{{ shown.next }}</dd>
            </div>
            <div>
                <dt>Owner</dt>
                <dd data-field="owner">{{ shown.owner }}</dd>
            </div>
            <div>
                <dt>Due</dt>
                <dd data-field="due">{{ shown.due }}</dd>
            </div>
            <div>
                <dt>Status changed</dt>
                <dd data-field="changed">{{ shown.changed }}</dd>
            </div>
        </dl>
        <p>
            <button
                type="button"
                class="button"
                :disabled="!ready"
                @click="refresh"
            >
                Refresh
            </button>
        </p>
        <p
            class="pathway-refreshed"
            role="status"
        >
            {{ refreshedAt }}
        </p>

        <fieldset class="fieldset">
            <legend>What happens next (simulated)</legend>
            <button
                type="button"
                class="button"
                :disabled="!ready"
                @click="accept"
            >
                GP resends; Cardiology accepts
            </button>
            <button
                type="button"
                class="button"
                :disabled="!ready"
                @click="admit"
            >
                Admit to Ward 4
            </button>
            <button
                type="button"
                class="button"
                :disabled="!ready"
                @click="requestTransfer"
            >
                Request a transfer to Ward 7
            </button>
            <template v-if="transferPending">
                <button
                    type="button"
                    class="button"
                    @click="decline"
                >
                    Ward 7 declines
                </button>
                <button
                    type="button"
                    class="button"
                    @click="confirmMove"
                >
                    Ward 7 confirms the move
                </button>
            </template>
            <button
                type="button"
                class="button"
                :disabled="!ready"
                @click="discharge"
            >
                Discharge home
            </button>
        </fieldset>

        <h3>History</h3>
        <ol class="pathway-history">
            <template
                v-for="(h, i) in history"
                :key="i"
                ><li>{{ h }}</li></template
            >
        </ol>

        <h2>Results after discharge</h2>
        <p>
            <button
                type="button"
                class="button"
                :disabled="!ready"
                @click="reviewAll"
            >
                Mark all as reviewed
            </button>
        </p>
        <ul class="pathway-results">
            <template
                v-for="r in results"
                :key="r.id"
            >
                <li :data-result="r.id">
                    <strong>{{ r.test }}</strong
                    >: {{ r.value }}
                    <template v-if="r.amended"
                        ><br /><span class="pathway-amended">{{ r.amended }}</span></template
                    >
                    <br /><span class="pathway-reviewed">{{
                        r.reviewedBy ? `Reviewed by ${r.reviewedBy}` : "Not reviewed"
                    }}</span>
                    <template v-if="r.followUp">
                        <br /><span class="pathway-follow-up"
                            >Follow-up: {{ r.followUp.owner }}, due {{ r.followUp.due }}. Outcome:
                            {{ r.followUp.outcome }}</span
                        >
                    </template>
                </li>
            </template>
        </ul>

        <h2>Medicines reconciliation</h2>
        <HorizontalScroller label="Medicines by source, scrolls sideways">
            <table class="pathway-medicines">
                <caption>
                    Medicines from three sources, each labelled
                </caption>
                <thead>
                    <tr>
                        <th scope="col">Medicine</th>
                        <th scope="col">Before admission (GP record)</th>
                        <th scope="col">On the ward (inpatient chart)</th>
                        <th scope="col">At discharge (discharge list)</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <th scope="row">Apixaban 5 mg twice daily</th>
                        <td>Taking</td>
                        <td>
                            Prescription active. 9 December, 08:00 dose omitted: held before a
                            procedure
                        </td>
                        <td>Continue</td>
                    </tr>
                    <tr>
                        <th scope="row">Ramipril 5 mg once daily</th>
                        <td>Taking</td>
                        <td>Stopped 8 December: low blood pressure</td>
                        <td>Stopped; the GP to review in 2 weeks</td>
                    </tr>
                    <tr>
                        <th scope="row">Atorvastatin 40 mg once daily</th>
                        <td>Not on the GP record</td>
                        <td>Started 10 December</td>
                        <td>New: continue</td>
                    </tr>
                </tbody>
            </table>
        </HorizontalScroller>
    </main>
</template>
