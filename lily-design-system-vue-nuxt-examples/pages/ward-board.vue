<script setup lang="ts">
// Ward board (spec/healthcare-ui item 9, P27-T9), ported from the SvelteKit reference: every bed's state is words, not colour,
// and live updates are summarised in one polite status region rather than announced cell by cell. The list names its scope
// (P53-T11). A historical snapshot (P61-T2) is an earlier, read-only copy of the board with its ward, date and time on screen:
// its own frozen data, with no cleaning action and no live region; returning shows the current board and puts focus back on the
// control that opened it. e2e/ward-board.spec.ts checks it.
import { computed, nextTick, onMounted, ref } from "vue";

type Bed = {
    bed: string;
    state: "occupied" | "free" | "cleaning";
    patient: string;
    score?: number;
    band?: string;
};
const STATE_WORDS = { occupied: "Occupied", free: "Free", cleaning: "Being cleaned" };
const BAND_WORDS: Record<string, string> = { low: "Low", medium: "Medium", high: "High" };

const beds = ref<Bed[]>([
    { bed: "Bed 1", state: "occupied", patient: "JONES, Mary", score: 1, band: "low" },
    { bed: "Bed 2", state: "occupied", patient: "OKAFOR, Chidi", score: 6, band: "medium" },
    { bed: "Bed 3", state: "cleaning", patient: "" },
    { bed: "Bed 4", state: "free", patient: "" },
]);

const summarise = (list: readonly Bed[]) =>
    `${list.filter((b) => b.state === "free").length} free, ${list.filter((b) => b.state === "cleaning").length} being cleaned, of ${list.length} beds`;
const summary = computed(() => summarise(beds.value));

// Invented. Frozen, so nothing on the current board can change it.
const SNAPSHOT = Object.freeze({
    ward: "Ward 7",
    at: "2026-11-14T06:00",
    atWords: "14 November 2026, 06:00",
    beds: Object.freeze([
        { bed: "Bed 1", state: "occupied", patient: "JONES, Mary", score: 2, band: "low" },
        { bed: "Bed 2", state: "occupied", patient: "OKAFOR, Chidi", score: 3, band: "low" },
        { bed: "Bed 3", state: "cleaning", patient: "" },
        { bed: "Bed 4", state: "occupied", patient: "EXAMPLE, Alexander", score: 0, band: "low" },
    ] as const satisfies readonly Bed[]) as readonly Bed[],
});
const view = ref<"current" | "snapshot">("current");
const snapshotOpener = ref<HTMLButtonElement | null>(null);
const snapshotHeading = ref<HTMLHeadingElement | null>(null);

async function openSnapshot() {
    view.value = "snapshot";
    await nextTick();
    snapshotHeading.value?.focus();
}

async function closeSnapshot() {
    view.value = "current";
    await nextTick();
    snapshotOpener.value?.focus();
}

// A press before the page's script is ready would be lost without a word, so the buttons wait for it.
const ready = ref(false);
onMounted(() => (ready.value = true));

function finishCleaning() {
    beds.value = beds.value.map((b) => (b.state === "cleaning" ? { ...b, state: "free" } : b));
}

const snapshotLabel = `Beds on ${SNAPSHOT.ward} at ${SNAPSHOT.atWords}`;

useHead({ title: "Ward board — Lily Design System" });
</script>

<template>
    <Header label="Site header">
        <div class="page-wrapper">
            <h1>Ward board</h1>
        </div>
    </Header>

    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>

        <p>
            A ward board. Each bed's state is written in words, and changes are summarised in one
            status line instead of being announced one cell at a time.
        </p>

        <template v-if="view === 'current'">
            <p>
                <button
                    ref="snapshotOpener"
                    type="button"
                    class="button"
                    :disabled="!ready"
                    @click="openSnapshot"
                >
                    View the 06:00 snapshot
                </button>
            </p>

            <p class="ward-board-scope">
                Ward 7, Riverside Hospital (invented), now. Other wards are not shown.
            </p>

            <p
                class="ward-board-summary"
                role="status"
            >
                {{ summary }}
            </p>

            <HorizontalScroller label="Beds on Ward 7">
                <Table label="Beds on Ward 7">
                    <TableHead>
                        <TableRow>
                            <TableTH scope="col">Bed</TableTH>
                            <TableTH scope="col">State</TableTH>
                            <TableTH scope="col">Patient</TableTH>
                            <TableTH scope="col">Early warning score</TableTH>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        <TableRow
                            v-for="bed in beds"
                            :key="bed.bed"
                            :data-state="bed.state"
                        >
                            <TableTH scope="row">{{ bed.bed }}</TableTH>
                            <TableTD>{{ STATE_WORDS[bed.state] }}</TableTD>
                            <TableTD>{{ bed.patient || "None" }}</TableTD>
                            <TableTD>
                                <EarlyWarningScoreView
                                    v-if="bed.score !== undefined && bed.band"
                                    system="NEWS2"
                                    :score="bed.score"
                                    :band="bed.band"
                                    :band-label="BAND_WORDS[bed.band]"
                                />
                                <template v-else>Not applicable</template>
                            </TableTD>
                        </TableRow>
                    </TableBody>
                </Table>
            </HorizontalScroller>

            <Button
                :disabled="!ready"
                @click="finishCleaning"
                >Mark cleaning finished</Button
            >
        </template>
        <section
            v-else
            class="ward-board-snapshot"
            aria-labelledby="ward-board-snapshot-heading"
            data-read-only=""
        >
            <h2
                id="ward-board-snapshot-heading"
                ref="snapshotHeading"
                tabindex="-1"
            >
                {{ SNAPSHOT.ward }} as it was at
                <time :datetime="SNAPSHOT.at">{{ SNAPSHOT.atWords }}</time>
            </h2>
            <p>A snapshot: read-only, and not the current state of the ward.</p>
            <p class="ward-board-snapshot-summary">{{ summarise(SNAPSHOT.beds) }}</p>
            <HorizontalScroller :label="snapshotLabel">
                <Table :label="snapshotLabel">
                    <TableHead>
                        <TableRow>
                            <TableTH scope="col">Bed</TableTH>
                            <TableTH scope="col">State</TableTH>
                            <TableTH scope="col">Patient</TableTH>
                            <TableTH scope="col">Early warning score</TableTH>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        <TableRow
                            v-for="bed in SNAPSHOT.beds"
                            :key="bed.bed"
                            :data-state="bed.state"
                        >
                            <TableTH scope="row">{{ bed.bed }}</TableTH>
                            <TableTD>{{ STATE_WORDS[bed.state] }}</TableTD>
                            <TableTD>{{ bed.patient || "None" }}</TableTD>
                            <TableTD>
                                <EarlyWarningScoreView
                                    v-if="bed.score !== undefined && bed.band"
                                    system="NEWS2"
                                    :score="bed.score"
                                    :band="bed.band"
                                    :band-label="BAND_WORDS[bed.band]"
                                />
                                <template v-else>Not applicable</template>
                            </TableTD>
                        </TableRow>
                    </TableBody>
                </Table>
            </HorizontalScroller>
            <p>
                <button
                    type="button"
                    class="button"
                    @click="closeSnapshot"
                >
                    Return to the current board
                </button>
            </p>
        </section>
    </main>
</template>
