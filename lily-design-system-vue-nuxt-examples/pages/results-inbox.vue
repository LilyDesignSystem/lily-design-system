<script setup lang="ts">
// Results inbox (tasks.md P40-T7, spec/lessons/ehr-products item 9), ported from the SvelteKit reference: results awaiting
// review, each with two identifiers, the result's flag in words, a priority in words and data-priority, and a review state in
// words. Rows are chosen with real checkboxes and a select-all with a mixed state; the bulk actions are buttons named for what
// they do. A change is summarised once in a polite status line and focus stays on the button. The list names its scope
// (P53-T11). e2e/results-inbox.spec.ts checks it.
import { computed, onMounted, ref, watchEffect } from "vue";

type Result = {
    id: string;
    patient: string;
    born: string;
    number: string;
    test: string;
    value: string;
    unit: string;
    interpretation: string;
    flagLabel: string;
    range: string;
    received: string;
    receivedLabel: string;
    priority: "routine" | "urgent";
    reviewedBy?: string;
};
const PRIORITY_WORDS = { routine: "Routine", urgent: "Urgent" };
// The reviewer is the signed-in clinician; the time is when the button was pressed. Both are the application's.
const REVIEWER = "Dr A. Rahman";

const results = ref<Result[]>([
    {
        id: "r1",
        patient: "JONES, Mary",
        born: "4 Mar 1958",
        number: "943 476 5919",
        test: "Potassium",
        value: "5.9",
        unit: "mmol/L",
        interpretation: "H",
        flagLabel: "High",
        range: "3.5–5.3",
        received: "2026-11-20T08:12",
        receivedLabel: "08:12",
        priority: "urgent",
    },
    {
        id: "r2",
        patient: "OKAFOR, Chidi",
        born: "12 Jul 1990",
        number: "943 476 5870",
        test: "Haemoglobin",
        value: "131",
        unit: "g/L",
        interpretation: "N",
        flagLabel: "",
        range: "130–170",
        received: "2026-11-20T08:40",
        receivedLabel: "08:40",
        priority: "routine",
    },
    {
        id: "r3",
        patient: "NGUYEN, Linh",
        born: "30 Sep 1977",
        number: "943 476 5900",
        test: "Sodium",
        value: "128",
        unit: "mmol/L",
        interpretation: "L",
        flagLabel: "Low",
        range: "133–146",
        received: "2026-11-20T09:05",
        receivedLabel: "09:05",
        priority: "routine",
    },
]);
const selected = ref<string[]>([]);
const summary = ref("");
const selectAll = ref<HTMLInputElement | null>(null);
// A choice before the page's script is ready would be lost without a word, so the controls wait for it.
const ready = ref(false);
onMounted(() => (ready.value = true));

const unreviewed = computed(() => results.value.filter((r) => !r.reviewedBy).length);
const allSelected = computed(() => selected.value.length === results.value.length);
// The select-all box shows "some" as its mixed state, which a screen reader announces as "mixed".
watchEffect(() => {
    if (selectAll.value)
        selectAll.value.indeterminate = selected.value.length > 0 && !allSelected.value;
});

function toggleAll(event: Event) {
    selected.value = (event.currentTarget as HTMLInputElement).checked
        ? results.value.map((r) => r.id)
        : [];
}

function toggle(id: string, on: boolean) {
    selected.value = on ? [...selected.value, id] : selected.value.filter((x) => x !== id);
}

function markReviewed() {
    if (selected.value.length === 0) {
        summary.value = "Select at least one result first.";
        return;
    }
    const at = "09:30";
    results.value = results.value.map((r) =>
        selected.value.includes(r.id) ? { ...r, reviewedBy: `${REVIEWER} at ${at}` } : r,
    );
    summary.value = `${selected.value.length} marked as reviewed.`;
    selected.value = [];
}

function markUrgent() {
    if (selected.value.length === 0) {
        summary.value = "Select at least one result first.";
        return;
    }
    results.value = results.value.map((r) =>
        selected.value.includes(r.id) ? { ...r, priority: "urgent" } : r,
    );
    summary.value = `${selected.value.length} marked as urgent.`;
}

useHead({ title: "Results inbox — Lily Design System" });
</script>

<template>
    <Header label="Site header">
        <div class="page-wrapper">
            <h1>Results inbox</h1>
        </div>
    </Header>

    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>

        <p>
            Results waiting for a clinician to review. Each flag, priority and review state is
            written in words; choose results with the checkboxes and act on them together.
        </p>

        <p class="results-inbox-coverage">
            Example General Practice (invented), results received today: {{ results.length }},
            oldest first; {{ unreviewed }} not yet reviewed. Results for other practices and earlier
            days are not in this list.
        </p>

        <div
            class="results-inbox-actions"
            role="group"
            aria-label="Actions on the selected results"
        >
            <Button
                :disabled="!ready"
                @click="markReviewed"
                >Mark selected as reviewed</Button
            >
            <Button
                :disabled="!ready"
                @click="markUrgent"
                >Mark selected as urgent</Button
            >
        </div>
        <p
            class="results-inbox-summary"
            role="status"
        >
            {{ summary }}
        </p>

        <HorizontalScroller label="Results waiting for review">
            <Table label="Results waiting for review">
                <TableHead>
                    <TableRow>
                        <TableTH scope="col">
                            <input
                                ref="selectAll"
                                type="checkbox"
                                aria-label="Select all results"
                                :disabled="!ready"
                                :checked="allSelected"
                                @change="toggleAll"
                            />
                        </TableTH>
                        <TableTH scope="col">Patient</TableTH>
                        <TableTH scope="col">Result</TableTH>
                        <TableTH scope="col">Received</TableTH>
                        <TableTH scope="col">Priority</TableTH>
                        <TableTH scope="col">Review</TableTH>
                    </TableRow>
                </TableHead>
                <TableBody>
                    <TableRow
                        v-for="r in results"
                        :key="r.id"
                        :data-priority="r.priority"
                        :data-reviewed="r.reviewedBy ? '' : undefined"
                    >
                        <TableTD>
                            <input
                                type="checkbox"
                                :aria-label="`Select ${r.test} for ${r.patient}`"
                                :disabled="!ready"
                                :checked="selected.includes(r.id)"
                                @change="
                                    toggle(r.id, ($event.currentTarget as HTMLInputElement).checked)
                                "
                            />
                        </TableTD>
                        <TableTH scope="row"
                            >{{ r.patient }}<br />Born {{ r.born }}, NHS number
                            {{ r.number }}</TableTH
                        >
                        <TableTD>
                            {{ r.test }}:
                            <ObservationView
                                :value="r.value"
                                :unit="r.unit"
                                :interpretation="r.interpretation"
                                :flag-label="r.flagLabel || undefined"
                                :range="r.range"
                            />
                        </TableTD>
                        <TableTD
                            ><time :datetime="r.received">{{ r.receivedLabel }}</time></TableTD
                        >
                        <TableTD>{{ PRIORITY_WORDS[r.priority] }}</TableTD>
                        <TableTD>{{
                            r.reviewedBy ? `Reviewed by ${r.reviewedBy}` : "Not reviewed"
                        }}</TableTD>
                    </TableRow>
                </TableBody>
            </Table>
        </HorizontalScroller>
    </main>
</template>
