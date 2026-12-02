<script setup lang="ts">
// A population indicator with a denominator to inspect (tasks.md P53-T4), ported from the SvelteKit reference: an invented
// district immunization coverage report. Zero reported, a missing report, a zero denominator and a suppressed cell are four
// different things, said in words; suppression is applied in lib/coverage.ts (shared/coverage.ts) before anything is shown, so
// a suppressed district has no numbers in the table, the total, the export or the drill-down. The named follow-up list is shown
// only to a role allowed to see that district. e2e/immunization-coverage.spec.ts checks it.
import { computed, nextTick, onMounted, ref } from "vue";
import { publish, total, toCsv, RAW_REPORTS, SUPPRESS_BELOW, type Cell } from "~/lib/coverage";

const locale = "en-GB";
const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
const cells: Cell[] = RAW_REPORTS.map(publish);
const sum = total(cells);

// What a cell says, in words, in the table, the chart's description and the drill-down alike.
function words(c: Cell): string {
    switch (c.kind) {
        case "coverage":
            return `${pct.format(c.percent)} (${c.numerator} of ${c.denominator.value}${c.denominator.estimated ? ", estimated" : ""})`;
        case "zero-denominator":
            return "Not calculated: no children in the target group";
        case "missing":
            return "No report received";
        case "suppressed":
            return `Suppressed: fewer than ${SUPPRESS_BELOW} children`;
    }
}

// Invented follow-up lists, by district; only a role allowed to see a district gets its names.
const FOLLOW_UP: Record<string, string[]> = {
    North: ["Child A (invented), due MMR dose 1", "Child B (invented), due DTP dose 3"],
    East: ["Child C (invented), due MMR dose 2"],
};
const ROLES = {
    analyst: { name: "Regional analyst", districts: [] as string[] },
    north: { name: "North district nurse", districts: ["North"] },
};
const role = ref<keyof typeof ROLES>("analyst");
const selected = ref<string | null>(null);
const detailHeading = ref<HTMLHeadingElement | null>(null);
const ready = ref(false);
onMounted(() => (ready.value = true));
const chosen = computed(() => cells.find((c) => c.district === selected.value));

async function drill(district: string) {
    selected.value = district;
    await nextTick();
    detailHeading.value?.focus();
}

function download() {
    const url = URL.createObjectURL(new Blob([toCsv(cells)], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "immunization-coverage.csv";
    a.click();
    URL.revokeObjectURL(url);
}

const BAR = 22;
const chartLabel = `MMR dose 1 coverage by district: ${cells.map((c) => `${c.district} ${words(c)}`).join("; ")}`;

useHead({ title: "Immunization coverage — Lily Design System" });
</script>

<template>
    <Header label="Site header">
        <div class="page-wrapper">
            <h1>Immunization coverage</h1>
        </div>
    </Header>

    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>

        <p>An invented district report. Every figure, place and child is made up.</p>

        <h2>About this indicator</h2>
        <dl class="coverage-definition">
            <div>
                <dt>Definition</dt>
                <dd>
                    Children aged 12 to 23 months who have had MMR dose 1, divided by all children
                    aged 12 to 23 months
                </dd>
            </div>
            <div>
                <dt>Source</dt>
                <dd>District immunization registers (invented)</dd>
            </div>
            <div>
                <dt>Period</dt>
                <dd>1 July to 30 September 2026</dd>
            </div>
            <div>
                <dt>Geography</dt>
                <dd>Six districts of an invented region</dd>
            </div>
            <div>
                <dt>Completeness</dt>
                <dd>5 of 6 districts reported</dd>
            </div>
            <div>
                <dt>Last update</dt>
                <dd><time datetime="2026-11-28">28 November 2026</time></dd>
            </div>
        </dl>

        <BarChart :label="chartLabel">
            <svg
                :viewBox="`0 0 320 ${cells.length * BAR + 10}`"
                width="100%"
                aria-hidden="true"
            >
                <g
                    v-for="(c, i) in cells"
                    :key="c.district"
                >
                    <text
                        x="0"
                        :y="i * BAR + 16"
                        font-size="11"
                        fill="currentColor"
                    >
                        {{ c.district }}
                    </text>
                    <template v-if="c.kind === 'coverage'">
                        <rect
                            x="60"
                            :y="i * BAR + 5"
                            :width="Math.max(1, c.percent * 200)"
                            height="14"
                            fill="currentColor"
                            :data-district="c.district"
                        />
                        <text
                            :x="66 + c.percent * 200"
                            :y="i * BAR + 16"
                            font-size="11"
                            fill="currentColor"
                        >
                            {{ pct.format(c.percent) }}
                        </text>
                    </template>
                    <text
                        v-else
                        x="60"
                        :y="i * BAR + 16"
                        font-size="11"
                        fill="currentColor"
                        font-style="italic"
                    >
                        {{
                            c.kind === "missing"
                                ? "no report"
                                : c.kind === "suppressed"
                                  ? "suppressed"
                                  : "not calculated"
                        }}
                    </text>
                </g>
            </svg>
            <template #dataTable>
                <HorizontalScroller label="Coverage by district, scrolls sideways">
                    <table>
                        <caption>
                            MMR dose 1 coverage by district, July to September 2026
                        </caption>
                        <thead>
                            <tr>
                                <th scope="col">District</th>
                                <th scope="col">Vaccinated</th>
                                <th scope="col">Target group</th>
                                <th scope="col">Coverage</th>
                                <th scope="col">Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr
                                v-for="c in cells"
                                :key="c.district"
                                :data-kind="c.kind"
                            >
                                <th scope="row">{{ c.district }}</th>
                                <template v-if="c.kind === 'coverage'">
                                    <td>{{ c.numerator }}</td>
                                    <td>
                                        {{ c.denominator.value
                                        }}<template v-if="c.denominator.estimated"
                                            ><br /><span class="coverage-estimate"
                                                >Estimated: {{ c.denominator.source }}</span
                                            ></template
                                        >
                                    </td>
                                    <td>{{ pct.format(c.percent) }}</td>
                                </template>
                                <td
                                    v-else
                                    colspan="3"
                                >
                                    {{ words(c) }}
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        class="button"
                                        :disabled="!ready"
                                        @click="drill(c.district)"
                                    >
                                        Details for {{ c.district }}
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr>
                                <th scope="row">Total of districts with a figure</th>
                                <td>{{ sum.numerator }}</td>
                                <td>
                                    {{ sum.denominator
                                    }}<template v-if="sum.estimated"
                                        ><br /><span class="coverage-estimate"
                                            >Includes an estimate</span
                                        ></template
                                    >
                                </td>
                                <td>
                                    {{
                                        sum.percent === undefined
                                            ? "Not calculated"
                                            : pct.format(sum.percent)
                                    }}
                                </td>
                                <td>Leaves out {{ sum.excluded.join(", ") }}</td>
                            </tr>
                        </tfoot>
                    </table>
                </HorizontalScroller>
            </template>
        </BarChart>

        <p>
            <button
                type="button"
                class="button"
                :disabled="!ready"
                @click="download"
            >
                Download the table as CSV
            </button>
        </p>

        <p>
            <label for="coverage-role">Viewing as</label>
            <select
                id="coverage-role"
                v-model="role"
                class="select"
            >
                <option
                    v-for="(r, value) in ROLES"
                    :key="value"
                    :value="value"
                >
                    {{ r.name }}
                </option>
            </select>
        </p>

        <section
            v-if="chosen"
            class="coverage-detail"
            aria-labelledby="coverage-detail-heading"
        >
            <h2
                id="coverage-detail-heading"
                ref="detailHeading"
                tabindex="-1"
            >
                {{ chosen.district }}
            </h2>
            <p class="coverage-detail-figure">{{ words(chosen) }}</p>
            <p v-if="chosen.kind === 'coverage' && chosen.denominator.estimated">
                The target group is an estimate from the {{ chosen.denominator.source }}, not a
                register count.
            </p>
            <h3>Children to follow up</h3>
            <p v-if="chosen.kind === 'suppressed'">
                Not shown: the figures for this district are suppressed.
            </p>
            <p v-else-if="!ROLES[role].districts.includes(chosen.district)">
                Your role cannot see named follow-up lists for {{ chosen.district }}.
            </p>
            <p v-else-if="(FOLLOW_UP[chosen.district] ?? []).length === 0">
                No children to follow up.
            </p>
            <ul
                v-else
                class="coverage-follow-up"
            >
                <li
                    v-for="child in FOLLOW_UP[chosen.district]"
                    :key="child"
                >
                    {{ child }}
                </li>
            </ul>
        </section>
    </main>
</template>
