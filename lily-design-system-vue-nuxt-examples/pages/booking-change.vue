<script setup lang="ts">
// A booking that changes (tasks.md P53-T12, from the WelshPAS and NHS Wales App audit), ported from the SvelteKit reference. One
// invented appointment seen by the patient and by a clinic clerk. The first alternative is taken by someone else before the
// patient accepts it, so that rebooking fails and the appointment does not change; the second succeeds. The original stays
// visible as "moved from", the clinic's time zone is said beside every time, and the interpreter's status is shown apart from the
// time. A patient view that cannot load offers a way to recover and never says the visit was cancelled.
// e2e/booking-change.spec.ts checks it.
import { nextTick, onMounted, ref } from "vue";

const ZONE = "Europe/London";
const ZONE_WORDS = "UK time";
const format = (iso: string) =>
    new Intl.DateTimeFormat("en-GB", {
        timeZone: ZONE,
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(iso));

type Slot = { id: string; at: string; available: boolean };
const ORIGINAL = "2026-12-08T10:30:00Z";
// Alternative A is taken by another patient between being offered and being accepted (simulated).
const ALTERNATIVES: Slot[] = [
    { id: "a", at: "2026-12-10T09:00:00Z", available: false },
    { id: "b", at: "2026-12-11T14:00:00Z", available: true },
];

const view = ref<"patient" | "clerk">("patient");
const patientViewFails = ref(false);
const loaded = ref(true);
const current = ref(ORIGINAL);
const movedFrom = ref<string | null>(null);
const requested = ref(false);
const choice = ref("");
const interpreter = ref<"requested" | "confirmed">("requested");
const outcome = ref("");
const outcomeIsError = ref(false);
const history = ref<string[]>([`Booked for ${format(ORIGINAL)}`]);
const ready = ref(false);
const heading = ref<HTMLHeadingElement | null>(null);
onMounted(() => (ready.value = true));

function requestMove() {
    requested.value = true;
    history.value = [...history.value, "Patient asked to move it, with a Welsh interpreter"];
}

async function accept() {
    const slot = ALTERNATIVES.find((s) => s.id === choice.value);
    if (!slot) {
        outcomeIsError.value = true;
        outcome.value = "Choose a new time";
        return;
    }
    if (!slot.available) {
        outcomeIsError.value = true;
        outcome.value = `${format(slot.at)} was taken before you accepted it. Your appointment has not changed: it is still ${format(current.value)}, ${ZONE_WORDS}.`;
        history.value = [...history.value, `Move to ${format(slot.at)} failed: taken first`];
        choice.value = "";
        return;
    }
    movedFrom.value = current.value;
    current.value = slot.at;
    requested.value = false;
    outcomeIsError.value = false;
    outcome.value = `Moved to ${format(slot.at)}, ${ZONE_WORDS}`;
    history.value = [...history.value, `Moved to ${format(slot.at)}`];
    await nextTick();
    heading.value?.focus();
}

function switchView(next: "patient" | "clerk") {
    view.value = next;
    loaded.value = !(next === "patient" && patientViewFails.value);
}

useHead({ title: "A booking that changes — Lily Design System" });
</script>

<template>
    <Header label="Site header">
        <div class="page-wrapper">
            <h1>A booking that changes</h1>
        </div>
    </Header>

    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>

        <p>One invented appointment, seen by the patient and by a clinic clerk.</p>

        <fieldset class="fieldset">
            <legend>Simulate</legend>
            <p>
                <label for="booking-view">View as</label>
                <select
                    id="booking-view"
                    class="select"
                    :value="view"
                    @change="
                        switchView(
                            ($event.currentTarget as HTMLSelectElement).value as
                                'patient' | 'clerk',
                        )
                    "
                >
                    <option value="patient">The patient</option>
                    <option value="clerk">A clinic clerk</option>
                </select>
            </p>
            <p>
                <label
                    ><input
                        v-model="patientViewFails"
                        type="checkbox"
                    />
                    The patient's view fails to load</label
                >
            </p>
        </fieldset>

        <section
            v-if="view === 'patient' && !loaded"
            class="booking-change-unavailable"
            aria-labelledby="booking-unavailable-heading"
        >
            <h2 id="booking-unavailable-heading">We could not load your appointment</h2>
            <p>
                This does not mean anything has changed. Try again, or call the clinic on 029 2000
                0000 (invented).
            </p>
            <button
                type="button"
                class="button"
                :disabled="!ready"
                @click="loaded = !patientViewFails"
            >
                Try again
            </button>
        </section>
        <section
            v-else
            class="booking-change-appointment"
            aria-labelledby="booking-heading"
        >
            <h2
                id="booking-heading"
                ref="heading"
                tabindex="-1"
            >
                {{
                    view === "patient"
                        ? "Your appointment"
                        : "Appointment for JONES, Mary (invented)"
                }}
            </h2>
            <dl>
                <div>
                    <dt>When</dt>
                    <dd class="booking-change-when">
                        <time :datetime="current">{{ format(current) }}</time
                        >, {{ ZONE_WORDS }} (the clinic's time zone)
                    </dd>
                </div>
                <div v-if="movedFrom">
                    <dt>Moved from</dt>
                    <dd class="booking-change-moved-from">
                        <del
                            ><time :datetime="movedFrom">{{ format(movedFrom) }}</time></del
                        >, {{ ZONE_WORDS }}
                    </dd>
                </div>
                <div>
                    <dt>Where</dt>
                    <dd>Riverside Clinic, Cardiff (invented)</dd>
                </div>
                <div>
                    <dt>Welsh interpreter</dt>
                    <dd
                        class="booking-change-interpreter"
                        :data-status="interpreter"
                    >
                        {{
                            interpreter === "confirmed"
                                ? "Confirmed"
                                : "Requested, not yet confirmed"
                        }}
                    </dd>
                </div>
            </dl>

            <template v-if="view === 'clerk'">
                <p>
                    <label for="interpreter-status">Interpreter service</label>
                    <select
                        id="interpreter-status"
                        v-model="interpreter"
                        class="select"
                    >
                        <option value="requested">has not confirmed</option>
                        <option value="confirmed">has confirmed</option>
                    </select>
                </p>
                <h3>History</h3>
                <ol class="booking-change-history">
                    <li
                        v-for="(entry, i) in history"
                        :key="i"
                    >
                        {{ entry }}
                    </li>
                </ol>
            </template>
            <button
                v-else-if="!requested"
                type="button"
                class="button"
                :disabled="!ready"
                @click="requestMove"
            >
                Ask to move this appointment
            </button>
            <form
                v-else
                novalidate
                @submit.prevent="accept"
            >
                <fieldset class="fieldset">
                    <legend>Choose a new time ({{ ZONE_WORDS }})</legend>
                    <label
                        v-for="slot in ALTERNATIVES"
                        :key="slot.id"
                    >
                        <input
                            v-model="choice"
                            type="radio"
                            name="new-time"
                            :value="slot.id"
                        />
                        <time :datetime="slot.at">{{ format(slot.at) }}</time>
                    </label>
                </fieldset>
                <button
                    type="submit"
                    class="button"
                    :disabled="!ready"
                >
                    Accept this time
                </button>
            </form>
        </section>

        <p
            class="booking-change-outcome"
            role="status"
            :data-error="outcomeIsError ? '' : undefined"
        >
            {{ outcome }}
        </p>
    </main>
</template>
