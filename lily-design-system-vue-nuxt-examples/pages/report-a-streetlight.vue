<script setup lang="ts">
// Ported from the SvelteKit reference (lily-design-system-svelte-sveltekit-examples/src/routes), by the same rules.
import { computed, nextTick, onMounted, ref } from "vue";

// A resident report, its receipt and a right of reply (tasks.md P54-T4). An invented council's streetlight report: a postal
// address or a written landmark (no map needed), an error summary, check your answers with a preview of what the public
// sees and what the council receives, and a receipt naming the office, the reference, the next contact and an assisted
// route, shown only once the (simulated) service accepts the report. The case's timeline shows a transfer and the
// resident saying the repair did not work, which reopens it. A failed confirmation email leaves the case open, and the
// public view never shows the resident's name or contact details. e2e/report-a-streetlight.spec.ts checks it.

type Step = "report" | "check" | "case";
const step = ref<Step>("report");
const street = ref("");
const town = ref("");
const landmark = ref("");
const problem = ref("");
const name = ref("");
const email = ref("");
const errors = ref<Record<string, string>>({});

// Simulation of the service.
const serviceAccepts = ref(true);
const emailWorks = ref(true);
const submitError = ref("");
const reference = ref("");
const emailSent = ref<boolean | null>(null);
const caseOpen = ref(true);
const audience = ref<"public" | "council">("public");
type Event = { at: string; words: string };
const timeline = ref<Event[]>([]);
const ready = ref(false);
onMounted(() => (ready.value = true));

const PROBLEMS: Record<string, string> = {
    out: "The light is out",
    "day-on": "The light is on during the day",
    damaged: "The column is damaged",
};
const location = computed(
    () =>
        [street.value.trim(), town.value.trim()].filter(Boolean).join(", ") ||
        `Near: ${landmark.value.trim()}`,
);

async function focus(id: string) {
    await nextTick();
    document.getElementById(id)?.focus();
}

function check(event: SubmitEvent) {
    event.preventDefault();
    const e: Record<string, string> = {};
    if (!street.value.trim() && !landmark.value.trim())
        e.street = "Enter a street address, or describe a landmark near the light";
    if (!problem.value) e.problem = "Choose what is wrong with the light";
    if (email.value.trim() && !email.value.includes("@"))
        e.email = "Enter an email address in the correct format, like name@example.com";
    errors.value = e;
    if (Object.keys(e).length) return void focus("report-error-summary");
    step.value = "check";
    void focus("step-heading");
}

function submit() {
    submitError.value = "";
    if (!serviceAccepts.value) {
        // Nothing was received, so there is no reference and no receipt.
        submitError.value =
            "The council's service did not accept the report. Nothing has been sent. Try again, or call 0300 000 0000 (invented).";
        return void focus("submit-error");
    }
    reference.value = "SL-20481";
    emailSent.value = email.value.trim() ? emailWorks.value : null;
    timeline.value = [{ at: "2026-12-01T09:12", words: "Reported by a resident" }];
    caseOpen.value = true;
    step.value = "case";
    void focus("step-heading");
}

function transfer() {
    timeline.value = [
        ...timeline.value,
        {
            at: "2026-12-02T08:30",
            words: "Transferred from the Highways office to the street lighting contractor (invented)",
        },
    ];
}
function repaired() {
    timeline.value = [
        ...timeline.value,
        { at: "2026-12-04T15:00", words: "Contractor marked it repaired" },
    ];
    caseOpen.value = false;
}
function notFixed() {
    timeline.value = [
        ...timeline.value,
        {
            at: "2026-12-05T19:40",
            words: "Resident replied: the light is still not working. Reopened.",
        },
    ];
    caseOpen.value = true;
}
const stamp = (iso: string) =>
    new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
    }).format(new Date(iso + "Z"));

useHead({ title: "Report a streetlight — Lily Design System" });
</script>

<template>
    <Header label="Site header">
        <div class="page-wrapper">
            <h1>Report a streetlight</h1>
        </div>
    </Header>

    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>
        <p>An invented council service. Use made-up details.</p>

        <fieldset class="fieldset">
            <legend>Simulate the service</legend>
            <label
                ><input
                    type="checkbox"
                    v-model="serviceAccepts"
                />
                The service accepts reports</label
            >
            <label
                ><input
                    type="checkbox"
                    v-model="emailWorks"
                />
                Confirmation emails are delivered</label
            >
        </fieldset>

        <template v-if="step === 'report'">
            <h2
                id="step-heading"
                tabindex="-1"
            >
                Where is the light, and what is wrong?
            </h2>
            <template v-if="Object.keys(errors).length">
                <ErrorSummary
                    title="There is a problem"
                    id="report-error-summary"
                >
                    <ul>
                        <template
                            v-for="[field, message] in Object.entries(errors)"
                            :key="field"
                        >
                            <li>
                                <a :href="`#${field}`">{{ message }}</a>
                            </li>
                        </template>
                    </ul>
                </ErrorSummary>
            </template>
            <form
                novalidate
                @submit="check"
            >
                <AddressInput label="Address near the light">
                    <p>
                        <label for="street">Street address</label>
                        <template v-if="errors.street"
                            ><span
                                class="error-message"
                                id="street-error"
                                >{{ errors.street }}</span
                            ></template
                        >
                        <input
                            id="street"
                            class="text-input"
                            autocomplete="off"
                            v-model="street"
                            :aria-invalid="errors.street ? 'true' : undefined"
                            :aria-describedby="errors.street ? 'street-error' : undefined"
                        />
                    </p>
                    <p>
                        <label for="town">Town</label>
                        <input
                            id="town"
                            class="text-input"
                            autocomplete="off"
                            v-model="town"
                        />
                    </p>
                </AddressInput>
                <p>
                    <label for="landmark">Or describe a landmark near it</label>
                    <span
                        class="hint"
                        id="landmark-hint"
                        >For example: the path behind the library, by the third bench</span
                    >
                    <input
                        id="landmark"
                        class="text-input"
                        aria-describedby="landmark-hint"
                        v-model="landmark"
                    />
                </p>
                <p>
                    <label for="problem">What is wrong</label>
                    <template v-if="errors.problem"
                        ><span
                            class="error-message"
                            id="problem-error"
                            >{{ errors.problem }}</span
                        ></template
                    >
                    <select
                        id="problem"
                        class="select"
                        v-model="problem"
                        :aria-invalid="errors.problem ? 'true' : undefined"
                        :aria-describedby="errors.problem ? 'problem-error' : undefined"
                    >
                        <option value="">Choose</option>
                        <template
                            v-for="[value, words] in Object.entries(PROBLEMS)"
                            :key="value"
                            ><option :value="value">{{ words }}</option></template
                        >
                    </select>
                </p>
                <p>
                    <label for="name">Your name (only the council sees it)</label>
                    <input
                        id="name"
                        class="text-input"
                        autocomplete="name"
                        v-model="name"
                    />
                </p>
                <p>
                    <label for="email">Email for your receipt (only the council sees it)</label>
                    <template v-if="errors.email"
                        ><span
                            class="error-message"
                            id="email-error"
                            >{{ errors.email }}</span
                        ></template
                    >
                    <input
                        id="email"
                        type="email"
                        class="text-input"
                        autocomplete="email"
                        v-model="email"
                        :aria-invalid="errors.email ? 'true' : undefined"
                        :aria-describedby="errors.email ? 'email-error' : undefined"
                    />
                </p>
                <button
                    type="submit"
                    class="button"
                    :disabled="!ready"
                >
                    Continue
                </button>
            </form> </template
        ><template v-else-if="step === 'check'">
            <h2
                id="step-heading"
                tabindex="-1"
            >
                Check your report
            </h2>
            <h3>What the public sees</h3>
            <SummaryList
                label="What the public sees"
                class="report-public-preview"
            >
                <SummaryListItem term="Location">{{ location }}</SummaryListItem>
                <SummaryListItem term="Problem">{{ PROBLEMS[problem] }}</SummaryListItem>
            </SummaryList>
            <h3>What the council receives</h3>
            <SummaryList
                label="What the council receives"
                class="report-council-preview"
            >
                <SummaryListItem term="Location">{{ location }}</SummaryListItem>
                <SummaryListItem term="Problem">{{ PROBLEMS[problem] }}</SummaryListItem>
                <SummaryListItem term="Name">{{ name.trim() || "Not given" }}</SummaryListItem>
                <SummaryListItem term="Email">{{
                    email.trim() || "Not given: no receipt by email"
                }}</SummaryListItem>
            </SummaryList>
            <template v-if="submitError"
                ><p
                    id="submit-error"
                    class="error-message"
                    tabindex="-1"
                    role="alert"
                >
                    {{ submitError }}
                </p></template
            >
            <p>
                <button
                    type="button"
                    class="button"
                    @click="
                        () => {
                            step = 'report';
                            void focus('step-heading');
                        }
                    "
                >
                    Change your report
                </button>
                <button
                    type="button"
                    class="button"
                    :disabled="!ready"
                    @click="submit"
                >
                    Send the report
                </button>
            </p> </template
        ><template v-else>
            <h2
                id="step-heading"
                tabindex="-1"
            >
                Report received
            </h2>
            <dl class="report-receipt">
                <div>
                    <dt>Reference</dt>
                    <dd>{{ reference }}</dd>
                </div>
                <div>
                    <dt>Handled by</dt>
                    <dd>Highways office, Example Council (invented)</dd>
                </div>
                <div>
                    <dt>Next contact</dt>
                    <dd>We will tell you within 5 working days what will happen next.</dd>
                </div>
                <div>
                    <dt>Help</dt>
                    <dd>
                        Call 0300 000 0000, or ask at any library desk (invented), quoting your
                        reference.
                    </dd>
                </div>
                <div>
                    <dt>Email</dt>
                    <dd class="report-email">
                        {{
                            emailSent === null
                                ? "No email given, so no email was sent. Keep your reference."
                                : emailSent
                                  ? `A copy was sent to ${email.trim()}.`
                                  : "We could not send the email. Your report is still open; keep your reference."
                        }}
                    </dd>
                </div>
                <div>
                    <dt>Status</dt>
                    <dd class="report-status">{{ caseOpen ? "Open" : "Marked repaired" }}</dd>
                </div>
            </dl>

            <p>
                <label for="audience">Show the case as seen by</label>
                <select
                    id="audience"
                    class="select"
                    v-model="audience"
                >
                    <option value="public">the public</option>
                    <option value="council">the council</option>
                </select>
            </p>
            <section
                class="report-case"
                aria-labelledby="case-heading"
                :data-audience="audience"
            >
                <h3 id="case-heading">Case {{ reference }}</h3>
                <p>Location: {{ location }}. Problem: {{ PROBLEMS[problem] }}.</p>
                <template v-if="audience === 'council'">
                    <p class="report-private">
                        Reported by {{ name.trim() || "a resident who gave no name"
                        }}{{ email.trim() ? `, ${email.trim()}` : "" }}
                    </p>
                </template>
                <TimelineList :label="`History of case ${reference}`">
                    <template
                        v-for="e in timeline"
                        :key="e.at"
                    >
                        <TimelineListItem
                            :datetime="e.at"
                            :heading="stamp(e.at)"
                            >{{ e.words }}</TimelineListItem
                        >
                    </template>
                </TimelineList>
            </section>

            <fieldset class="fieldset">
                <legend>What happens next (simulated)</legend>
                <button
                    type="button"
                    class="button"
                    @click="transfer"
                >
                    The council transfers it
                </button>
                <button
                    type="button"
                    class="button"
                    @click="repaired"
                >
                    The contractor marks it repaired
                </button>
                <template v-if="!caseOpen">
                    <button
                        type="button"
                        class="button"
                        @click="notFixed"
                    >
                        The light is still not working
                    </button>
                </template>
            </fieldset>
        </template>
    </main>
</template>
