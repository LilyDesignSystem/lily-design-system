<script setup lang="ts">
// Ported from the SvelteKit reference (lily-design-system-svelte-sveltekit-examples/src/routes), by the same rules.
import { nextTick, onMounted, ref } from "vue";

// Registration beyond a known national identity, and delegated access (tasks.md P53-T5). An invented local register.
// A patient may have one name, a birth date known only to the year or the month, and a provisional identity; nothing is
// invented to fill a gap (no surname, day or number). Each identifier carries its issuer and how it was checked. Records
// that may be the same person are kept, side by side, for a person to decide. A representative acting for a dependent sees
// whose record is open in the heading and in every confirmation, and a sharing permission names who acts, whose records,
// the recipient, the scope, the purpose and the dates, with past access kept apart from future permission.
// e2e/registration.spec.ts checks it.

type Identifier = { kind: string; value: string; issuer: string; verification: string };
type Person = {
    key: string;
    names: string[]; // as the person gives them; one name is a whole name
    born: { year: number; month?: number; day?: number };
    identity: "confirmed" | "provisional";
    identifiers: Identifier[];
    duplicateOf?: string;
};
const REGISTER: Person[] = [
    {
        key: "p1",
        names: ["Amara"],
        born: { year: 1987 },
        identity: "provisional",
        identifiers: [
            {
                kind: "Hospital number",
                value: "RH-004213",
                issuer: "Riverside Hospital (invented)",
                verification: "Issued here at registration",
            },
        ],
    },
    {
        key: "p2",
        names: ["Amara"],
        born: { year: 1987, month: 6 },
        identity: "provisional",
        identifiers: [
            {
                kind: "Clinic number",
                value: "HC-118",
                issuer: "Hillfoot Clinic (invented)",
                verification: "Not checked against a document",
            },
        ],
        duplicateOf: "p1",
    },
    {
        key: "p3",
        names: ["João", "Silva"],
        born: { year: 1990, month: 3 },
        identity: "confirmed",
        identifiers: [
            {
                kind: "Passport",
                value: "CB123456 (invented)",
                issuer: "Portugal",
                verification: "Seen by the registrar",
            },
        ],
    },
];
const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];
const nameWords = (p: Person) =>
    p.names.length === 1 ? `${p.names[0]} (one name)` : p.names.join(" ");
const bornWords = (b: Person["born"]) =>
    b.day && b.month
        ? `${b.day} ${MONTHS[b.month - 1]} ${b.year}`
        : b.month
          ? `${MONTHS[b.month - 1]} ${b.year} (day not known)`
          : `${b.year} (year only)`;

const name = ref("");
const year = ref("");
const results = ref<Person[] | null>(null);
const ready = ref(false);
onMounted(() => (ready.value = true));
const resultsHeading = ref<HTMLHeadingElement | undefined>(undefined);

async function search(event: SubmitEvent) {
    event.preventDefault();
    const n = name.value.trim().toLowerCase();
    const y = year.value.trim();
    results.value = REGISTER.filter(
        (p) =>
            (!n || p.names.some((x) => x.toLowerCase().startsWith(n))) &&
            (!y || String(p.born.year) === y),
    );
    await nextTick();
    resultsHeading.value?.focus();
}

// Delegated access: one representative, acting for themself or for a dependent.
const ACTORS = {
    self: { name: "Kofi Example (invented)", heading: "Your records", whose: "your" },
    child: {
        name: "Ama Example (invented), your child",
        heading: "Records for Ama Example (you are acting for them)",
        whose: "Ama Example's",
    },
} as const;
const actingFor = ref<keyof typeof ACTORS>("self");
const shared = ref("");
function share() {
    shared.value = `Shared ${ACTORS[actingFor.value].whose} immunization record with the school nurse (invented), for school entry, from 1 December 2026 to 31 January 2027.`;
}

useHead({ title: "Registration — Lily Design System" });
</script>

<template>
    <Header label="Site header">
        <div class="page-wrapper">
            <h1>Registration</h1>
        </div>
    </Header>

    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>
        <p>
            An invented local register. Not everyone has a surname, a full birth date or a national
            number.
        </p>

        <h2>Find someone on the register</h2>
        <form
            role="search"
            aria-label="Find someone on the register"
            @submit="search"
        >
            <label for="reg-name">Any name</label>
            <input
                id="reg-name"
                class="text-input"
                autocomplete="off"
                v-model="name"
            />
            <label for="reg-year">Year of birth</label>
            <input
                id="reg-year"
                class="text-input"
                inputmode="numeric"
                autocomplete="off"
                v-model="year"
            />
            <button
                type="submit"
                class="button"
                :disabled="!ready"
            >
                Search the register
            </button>
        </form>

        <template v-if="results !== null">
            <h2
                ref="resultsHeading"
                tabindex="-1"
            >
                {{
                    results.length === 0
                        ? "No one matches"
                        : results.length === 1
                          ? "1 record matches"
                          : `${results.length} records match`
                }}
            </h2>
            <p>Searched: this example's invented local register only.</p>
            <template
                v-for="p in results"
                :key="p.key"
            >
                <section
                    class="registration-record"
                    :aria-label="`${nameWords(p)}, born ${bornWords(p.born)}`"
                    :data-key="p.key"
                >
                    <h3 :id="`${p.key}-name`">{{ nameWords(p) }}</h3>
                    <dl>
                        <div>
                            <dt>Born</dt>
                            <dd>{{ bornWords(p.born) }}</dd>
                        </div>
                        <div>
                            <dt>Identity</dt>
                            <dd>
                                {{
                                    p.identity === "provisional"
                                        ? "Provisional: not yet confirmed"
                                        : "Confirmed"
                                }}
                            </dd>
                        </div>
                        <div>
                            <dt>National number</dt>
                            <dd>None held</dd>
                        </div>
                        <template
                            v-for="id in p.identifiers"
                            :key="id.value"
                        >
                            <div>
                                <dt>{{ id.kind }}</dt>
                                <dd>
                                    {{ id.value }}, issued by {{ id.issuer }}.
                                    {{ id.verification }}.
                                </dd>
                            </div>
                        </template>
                    </dl>
                    <template v-if="p.duplicateOf || REGISTER.some((q) => q.duplicateOf === p.key)">
                        <p class="registration-duplicate">
                            <strong>Possible duplicate:</strong> another record may be the same
                            person. Kept apart until a person reviews both.
                        </p>
                    </template>
                </section>
            </template>
        </template>

        <h2>Acting for someone else</h2>
        <p>
            <label for="acting-for">Acting for</label>
            <select
                id="acting-for"
                class="select"
                v-model="actingFor"
                @change="() => (shared = '')"
            >
                <option value="self">Yourself, Kofi Example (invented)</option>
                <option value="child">Ama Example (invented), your child</option>
            </select>
        </p>
        <!-- A plain div: as a labelled <section>, this block made Firefox crash while axe scanned it after the search form had focus
             (2026-12-01, tasks.md P53-T5a). The h3 still names it. -->
        <div
            class="registration-delegated"
            :data-acting-for="actingFor"
        >
            <h3 id="delegated-heading">{{ ACTORS[actingFor].heading }}</h3>
            <dl class="registration-permission">
                <div>
                    <dt>Who acts</dt>
                    <dd>Kofi Example (invented)</dd>
                </div>
                <div>
                    <dt>Whose records</dt>
                    <dd>{{ actingFor === "self" ? "Kofi Example's" : "Ama Example's" }}</dd>
                </div>
                <div>
                    <dt>Recipient</dt>
                    <dd>School nurse, Riverside Primary (invented)</dd>
                </div>
                <div>
                    <dt>Scope</dt>
                    <dd>Immunization record only</dd>
                </div>
                <div>
                    <dt>Purpose</dt>
                    <dd>School entry</dd>
                </div>
                <div>
                    <dt>Dates</dt>
                    <dd>1 December 2026 to 31 January 2027</dd>
                </div>
            </dl>
            <button
                type="button"
                class="button"
                :disabled="!ready"
                @click="share"
            >
                Share {{ ACTORS[actingFor].whose }} immunization record
            </button>
            <p
                class="registration-shared"
                role="status"
            >
                {{ shared }}
            </p>
            <h4>Past access</h4>
            <p class="registration-past">
                {{
                    actingFor === "child"
                        ? "Viewed by the school nurse on 3 November 2026, under an earlier permission that has ended."
                        : "No one else has viewed your records."
                }}
            </p>
            <h4>Future permission</h4>
            <p class="registration-future">
                Only what is shared above, until 31 January 2027. You can stop it at any time.
            </p>
        </div>
    </main>
</template>
