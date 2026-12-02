<script setup lang="ts">
// Observations chart (spec/healthcare-ui item 9, P27-T9), ported from the SvelteKit reference: a line chart of a vital sign with
// its data table as a sibling (the chart pattern), the latest value as an ObservationView with its flag in words, and the early
// warning score shown, not computed. The time axis is elapsed time over a fixed period (P61-T1), and a dictated reading is
// reviewed before it reaches the chart (P61-T3). e2e/observations-chart.spec.ts checks it.
import { computed, ref } from "vue";

// One list, as the host's own validated code supplies it: each reading with its interpretation, and the score for it. The
// headline, the chart, its description and the table are all read from it, so they cannot disagree.
type Reading = {
    time: string;
    rate: number;
    code: string;
    flag?: string;
    // A reading added on this page has no score until the host's validated code computes one.
    score?: number;
    band?: string;
    bandWords?: string;
    escalation?: string;
};
const all: Reading[] = [
    {
        time: "06:00",
        rate: 18,
        code: "N",
        score: 0,
        band: "low",
        bandWords: "Low",
        escalation: "Routine monitoring",
    },
    {
        time: "07:00",
        rate: 19,
        code: "N",
        score: 0,
        band: "low",
        bandWords: "Low",
        escalation: "Routine monitoring",
    },
    {
        time: "10:00",
        rate: 20,
        code: "N",
        score: 0,
        band: "low",
        bandWords: "Low",
        escalation: "Routine monitoring",
    },
    {
        time: "14:00",
        rate: 23,
        code: "H",
        flag: "High",
        score: 2,
        band: "low",
        bandWords: "Low",
        escalation: "Ward-based response",
    },
    {
        time: "18:00",
        rate: 26,
        code: "H",
        flag: "High",
        score: 5,
        band: "medium",
        bandWords: "Medium",
        escalation: "Urgent ward-based response",
    },
    {
        time: "22:00",
        rate: 16,
        code: "N",
        score: 1,
        band: "low",
        bandWords: "Low",
        escalation: "Ward-based response",
    },
];
const shown = ref(5);
// A dictated reading the person confirmed (P61-T3). Nothing reaches this list before Confirm.
const added = ref<Reading[]>([]);
const readings = computed(() =>
    [...all.slice(0, shown.value), ...added.value].sort(
        (a, b) => minutes(a.time) - minutes(b.time),
    ),
);
const first = computed(() => readings.value[0]);
const latest = computed(() => readings.value[readings.value.length - 1]);
// The time axis is elapsed time (GTAB-085, spec/lessons/giussepe198/common-user-interface; P61-T1): an hour is the same
// width anywhere on it, so readings taken at uneven intervals keep their real gaps. The displayed period is fixed, 06:00 to
// 22:00, so revealing a later reading never moves the ones already plotted.
const minutes = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
};
const periodStart = minutes("06:00");
const periodEnd = minutes("22:00");
const timeToX = (time: string) =>
    20 + ((minutes(time) - periodStart) / (periodEnd - periodStart)) * 180;
// 5 to 55 breaths/min fills the height, so a dictated 50 is plotted, not drawn off the chart.
const rateToY = (rate: number) => 100 - (rate - 5) * 1.8;

// Reviewing a dictated reading (P61-T3, spec/lessons/giussepe198/common-user-interface). A scripted transcript stands in for
// the recogniser: it heard "fifteen" or "fifty", so both are offered and neither is chosen. Choosing fills the field, which the
// person can correct; nothing changes on the chart until Confirm, which adds exactly one reading with the reviewed value
// and its unit. Cancel discards the draft. All input is synthetic.
const DICTATED_AT = "19:00";
const CANDIDATES = ["15", "50"] as const;
const draft = ref("");
const draftError = ref("");
const dictationStatus = ref("");
const rateInput = ref<HTMLInputElement | null>(null);
const reviewed = computed(() =>
    /^\d{1,3}$/.test(draft.value.trim()) ? Number(draft.value.trim()) : undefined,
);

function choose(value: string) {
    draft.value = value;
    draftError.value = "";
}

function cancelDictation() {
    draft.value = "";
    draftError.value = "";
    dictationStatus.value = "Dictated reading discarded; the chart is unchanged";
}

function confirmDictation() {
    const value = reviewed.value;
    if (value === undefined || value < 1) {
        draftError.value =
            "Choose what was said, or type the rate as a whole number of breaths per minute";
        dictationStatus.value = "";
        rateInput.value?.focus();
        return;
    }
    const high = value > 20;
    const low = value < 12;
    added.value = [
        ...added.value,
        {
            time: DICTATED_AT,
            rate: value,
            code: high ? "H" : low ? "L" : "N",
            flag: high ? "High" : low ? "Low" : undefined,
        },
    ];
    dictationStatus.value = `Added ${value} breaths/min at ${DICTATED_AT}`;
    draft.value = "";
    draftError.value = "";
}
const points = computed(() =>
    readings.value.map((r) => `${timeToX(r.time)},${rateToY(r.rate)}`).join(" "),
);

useHead({ title: "Observations chart — Lily Design System" });
</script>

<template>
    <Header label="Site header">
        <div class="page-wrapper">
            <h1>Observations chart</h1>
        </div>
    </Header>

    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>

        <p>
            Respiration rate for an invented patient on 14 November 2026, with the latest reading
            and the early warning score your own validated code computed.
        </p>

        <p>
            Latest, <time :datetime="latest.time">{{ latest.time }}</time
            >:
            <ObservationView
                label="Respiration rate"
                :value="String(latest.rate)"
                unit="breaths/min"
                :interpretation="latest.code"
                :flag-label="latest.flag"
                range="12–20"
            />
        </p>
        <p>
            <EarlyWarningScoreView
                v-if="latest.score !== undefined && latest.band && latest.bandWords"
                system="NEWS2"
                :score="latest.score"
                :band="latest.band"
                :band-label="latest.bandWords"
                :escalation="latest.escalation"
            />
            <span
                v-else
                class="observations-chart-unscored"
                >NEWS2: not yet scored for the {{ latest.time }} reading</span
            >
        </p>

        <p>
            <Button
                type="button"
                :disabled="shown === all.length"
                @click="shown = all.length"
                >Show the 22:00 reading</Button
            >
        </p>

        <LineChart
            :label="`Respiration rate, ${first.rate} breaths per minute at ${first.time}, ${latest.rate} at ${latest.time}`"
        >
            <svg
                viewBox="0 0 220 110"
                width="100%"
                aria-hidden="true"
            >
                <polyline
                    :points="points"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                />
                <circle
                    v-for="r in readings"
                    :key="r.time"
                    :cx="timeToX(r.time)"
                    :cy="rateToY(r.rate)"
                    r="2.5"
                    fill="currentColor"
                    :data-time="r.time"
                />
            </svg>
            <template #dataTable>
                <table>
                    <caption>
                        Respiration rate, breaths per minute
                    </caption>
                    <thead>
                        <tr>
                            <th scope="col">Time</th>
                            <th scope="col">Rate</th>
                            <th scope="col">Flag</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="r in readings"
                            :key="r.time"
                        >
                            <th scope="row">
                                <time :datetime="r.time">{{ r.time }}</time>
                            </th>
                            <td>{{ r.rate }}</td>
                            <td>{{ r.flag ?? "None" }}</td>
                        </tr>
                    </tbody>
                </table>
            </template>
        </LineChart>

        <h2 id="dictated-heading">A dictated reading to review</h2>
        <section
            class="dictated-reading"
            aria-labelledby="dictated-heading"
        >
            <p>
                Dictated at <time :datetime="DICTATED_AT">{{ DICTATED_AT }}</time> (a scripted,
                invented transcript):
            </p>
            <blockquote class="dictated-reading-transcript">
                <p>“Respiration rate fifteen… fifty, breaths per minute.”</p>
            </blockquote>
            <fieldset class="radio-group">
                <legend>Which rate was said?</legend>
                <label
                    v-for="value in CANDIDATES"
                    :key="value"
                >
                    <input
                        type="radio"
                        name="dictated-candidate"
                        :value="value"
                        :checked="draft === value"
                        @change="choose(value)"
                    />
                    {{ value }} breaths/min
                </label>
            </fieldset>
            <p>
                <label for="dictated-rate">Rate to add, breaths/min</label>
                <span
                    v-if="draftError"
                    id="dictated-rate-error"
                    class="error-message"
                    >{{ draftError }}</span
                >
                <input
                    id="dictated-rate"
                    ref="rateInput"
                    v-model="draft"
                    class="text-input"
                    inputmode="numeric"
                    autocomplete="off"
                    :aria-invalid="draftError ? 'true' : undefined"
                    :aria-describedby="draftError ? 'dictated-rate-error' : undefined"
                />
            </p>
            <p>
                <button
                    type="button"
                    class="button"
                    @click="confirmDictation"
                >
                    {{
                        reviewed === undefined
                            ? "Confirm the reading"
                            : `Confirm ${reviewed} breaths/min at ${DICTATED_AT}`
                    }}
                </button>
                <button
                    type="button"
                    class="button"
                    @click="cancelDictation"
                >
                    Cancel
                </button>
            </p>
            <p
                class="dictated-reading-status"
                role="status"
            >
                {{ dictationStatus }}
            </p>
        </section>

        <h2>A corrected result</h2>
        <p>
            Who follows up a corrected result is the service's decision; the page shows what the
            service supplies. Seeing, acknowledging and finishing the follow-up are three different
            things.
        </p>
        <section
            class="corrected-result"
            aria-label="Corrected potassium result"
        >
            <p>
                <ObservationView
                    label="Potassium"
                    value="4.8"
                    unit="mmol/L"
                    range="3.5–5.3"
                    interpretation="N"
                    status="corrected"
                    status-label="Corrected 14 Nov 2026, 16:40"
                    previous-value="6.1"
                    previous-label="was 6.1 until 16:40"
                />
            </p>
            <dl>
                <div>
                    <dt>Sample collected</dt>
                    <dd><time datetime="2026-11-14T09:15">14 Nov 2026, 09:15</time></dd>
                </div>
                <div>
                    <dt>Amended</dt>
                    <dd><time datetime="2026-11-14T16:40">14 Nov 2026, 16:40</time></dd>
                </div>
                <div>
                    <dt>Responsible for follow-up</dt>
                    <dd>Ward 4B medical team (invented)</dd>
                </div>
                <div>
                    <dt>Seen</dt>
                    <dd>Yes, 14 Nov 2026, 16:52</dd>
                </div>
                <div>
                    <dt>Acknowledged</dt>
                    <dd>No</dd>
                </div>
                <div>
                    <dt>Follow-up</dt>
                    <dd>Not completed: review of the earlier treatment is open</dd>
                </div>
            </dl>
        </section>
    </main>
</template>
