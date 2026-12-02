<script setup lang="ts">
// Find a patient (tasks.md P30-T4, spec/lessons/openemr item 4), ported from the SvelteKit reference: a search of several
// fields; each result shows two identifiers; no results is said in words; a single match is never opened by itself, so the
// person always confirms who they mean; possible duplicates are shown side by side, never merged. Names are folded the same way
// as the query (P59-T3); an exact NHS number is checked before any search and never reaches the address (P59-T2); the results
// say what was searched (P53-T11). e2e/find-patient.spec.ts checks it.
import { nextTick, onMounted, ref } from "vue";
import { formatPartialDate } from "~/components/clinical-format";
import {
    stripSeparators,
    validateNhsNumber,
    type IdentifierReason,
} from "~/components/national-identifiers";
import { DEMO_PATIENTS, searchKey, type DemoPatient } from "~/lib/demo-patients";

// One list with the patient summary, so a result opens the person it names (P53-T1).
type Person = DemoPatient;
const PEOPLE: Person[] = DEMO_PATIENTS;
const bornLabel = (p: Person) => formatPartialDate(p.born, "en-GB", { month: "short" });

// A search before the page's script is ready would submit natively and reload the page, losing what was typed, so the buttons
// wait for it.
const ready = ref(false);
onMounted(() => (ready.value = true));

const family = ref("");
const given = ref("");
const results = ref<Person[] | null>(null);
const resultsHeading = ref<HTMLHeadingElement | null>(null);

async function search() {
    // The query and the stored names are folded the same way, so "AP GRUFFYDD" and a decomposed "Siân" find the record; the
    // results show the stored spelling.
    const f = searchKey(family.value);
    const g = searchKey(given.value);
    results.value = PEOPLE.filter(
        (p) =>
            (!f || searchKey(p.family).startsWith(f)) && (!g || searchKey(p.given).startsWith(g)),
    );
    // Focus moves to the results heading, never into a record: even one match waits for the person to choose it.
    await nextTick();
    resultsHeading.value?.focus();
}

// Exact lookup by NHS number. A number that fails the shared validator is kept as typed, with the reason in words, and finds no
// one. A valid number matches only its own digits, with or without spaces. The form has no name and no address, so the number
// never reaches the URL or a server log.
const nhsNumber = ref("");
const nhsError = ref("");
const nhsErrors: Record<IdentifierReason | "empty", string> = {
    empty: "Enter an NHS number",
    characters: "An NHS number has numbers only, with spaces if you like",
    length: "An NHS number is 10 digits long",
    checksum: "This is not a valid NHS number. Check each digit and try again",
    date: "This is not a valid NHS number. Check each digit and try again",
    structure: "This is not a valid NHS number. Check each digit and try again",
};

async function searchNumber() {
    const typed = nhsNumber.value.trim();
    const check =
        typed === ""
            ? { valid: false as const, reason: "empty" as const }
            : validateNhsNumber(typed);
    if (!check.valid) {
        nhsError.value = nhsErrors[check.reason];
        results.value = null;
        await nextTick();
        document.getElementById("nhs-number")?.focus();
        return;
    }
    nhsError.value = "";
    const digits = stripSeparators(typed);
    results.value = PEOPLE.filter((p) => stripSeparators(p.number) === digits);
    await nextTick();
    resultsHeading.value?.focus();
}

const key = (p: Person) => `${p.family}|${p.given}|${p.born}`;
const duplicates = (p: Person) => (results.value ?? []).filter((q) => key(q) === key(p)).length > 1;

useHead({ title: "Find a patient — Lily Design System" });
</script>

<template>
    <Header label="Site header">
        <div class="page-wrapper">
            <h1>Find a patient</h1>
        </div>
    </Header>

    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>

        <p>
            Search by name, or by an exact NHS number. Every result shows a date of birth and an NHS
            number, a single match is never opened for you, and records that may be the same person
            are shown side by side.
        </p>

        <form
            role="search"
            aria-label="Find a patient"
            @submit.prevent="search"
        >
            <label for="family">Family name</label>
            <input
                id="family"
                v-model="family"
                autocomplete="off"
            />
            <label for="given">Given name</label>
            <input
                id="given"
                v-model="given"
                autocomplete="off"
            />
            <Button
                type="submit"
                :disabled="!ready"
                >Search</Button
            >
        </form>

        <form
            role="search"
            aria-label="Find by NHS number"
            novalidate
            @submit.prevent="searchNumber"
        >
            <label for="nhs-number">NHS number</label>
            <p
                v-if="nhsError"
                id="nhs-number-error"
                class="error-message"
            >
                {{ nhsError }}
            </p>
            <EnglandNationalHealthServiceNumberInput
                id="nhs-number"
                v-model="nhsNumber"
                label="NHS number"
                inputmode="numeric"
                :aria-invalid="nhsError ? 'true' : undefined"
                :aria-describedby="nhsError ? 'nhs-number-error' : undefined"
            />
            <Button
                type="submit"
                :disabled="!ready"
                >Find by NHS number</Button
            >
        </form>

        <template v-if="results !== null">
            <h2
                ref="resultsHeading"
                tabindex="-1"
            >
                {{
                    results.length === 0
                        ? "No patients match"
                        : results.length === 1
                          ? "1 patient matches"
                          : `${results.length} patients match`
                }}
            </h2>
            <p class="find-patient-scope">
                Searched: this example's invented patients only, not a national or local register.
            </p>
            <p v-if="results.length === 0">Check the spelling, or search with fewer details.</p>
            <Table
                v-else
                label="Matching patients"
            >
                <TableHead>
                    <TableRow>
                        <TableTH scope="col">Name</TableTH>
                        <TableTH scope="col">Date of birth</TableTH>
                        <TableTH scope="col">NHS number</TableTH>
                        <TableTH scope="col">Record</TableTH>
                    </TableRow>
                </TableHead>
                <TableBody>
                    <TableRow
                        v-for="p in results"
                        :key="p.number"
                        :data-possible-duplicate="duplicates(p) ? '' : undefined"
                    >
                        <TableTH scope="row">
                            {{ p.family }}, {{ p.given
                            }}<template v-if="duplicates(p)"
                                ><br /><strong>Possible duplicate record</strong></template
                            >
                        </TableTH>
                        <TableTD
                            ><time :datetime="p.born">{{ bornLabel(p) }}</time></TableTD
                        >
                        <TableTD>{{ p.number }}</TableTD>
                        <TableTD
                            ><a :href="`/patient-summary?patient=${p.key}`"
                                >Open record for {{ p.given }} {{ p.family }}, {{ bornLabel(p) }},
                                NHS number {{ p.number }}</a
                            ></TableTD
                        >
                    </TableRow>
                </TableBody>
            </Table>
        </template>
    </main>
</template>
