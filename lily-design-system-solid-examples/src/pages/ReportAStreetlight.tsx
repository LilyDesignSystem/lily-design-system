import type { JSX } from "@solidjs/web";
import { For, Show, createSignal } from "solid-js";
import {
    AddressInput,
    BackLink,
    ErrorSummary,
    SummaryList,
    SummaryListItem,
    TimelineList,
    TimelineListItem,
} from "@lilydesignsystem/solid-headless";

// A resident report, its receipt and a right of reply (tasks.md P54-T4), ported from the SvelteKit reference as in the React app.
// An invented council's streetlight report: a postal address or a written landmark (no map needed), an error summary, check your
// answers with a preview of what the public sees and what the council receives, and a receipt naming the office, the reference, the
// next contact and an assisted route, shown only once the (simulated) service accepts the report. The case's timeline shows a
// transfer and the resident saying the repair did not work, which reopens it. A failed confirmation email leaves the case open, and
// the public view never shows the resident's name or contact details. e2e/report-a-streetlight.spec.ts checks it.

type Step = "report" | "check" | "case";
type CaseEvent = { at: string; words: string };
type Errors = { street?: string; problem?: string; email?: string };

const PROBLEMS: Record<string, string> = {
    out: "The light is out",
    "day-on": "The light is on during the day",
    damaged: "The column is damaged",
};
const stamp = (iso: string) =>
    new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
    }).format(new Date(iso + "Z"));
// Focus the element once the next render has put it on the page.
const focus = (id: string) => setTimeout(() => document.getElementById(id)?.focus());

export default function ReportAStreetlight(): JSX.Element {
    const [step, setStep] = createSignal<Step>("report");
    const [street, setStreet] = createSignal("");
    const [town, setTown] = createSignal("");
    const [landmark, setLandmark] = createSignal("");
    const [problem, setProblem] = createSignal("");
    const [name, setName] = createSignal("");
    const [email, setEmail] = createSignal("");
    const [errors, setErrors] = createSignal<Errors>({});
    // Simulation of the service.
    const [serviceAccepts, setServiceAccepts] = createSignal(true);
    const [emailWorks, setEmailWorks] = createSignal(true);
    const [submitError, setSubmitError] = createSignal("");
    const [reference, setReference] = createSignal("");
    const [emailSent, setEmailSent] = createSignal<boolean | null>(null);
    const [caseOpen, setCaseOpen] = createSignal(true);
    const [audience, setAudience] = createSignal<"public" | "council">("public");
    const [timeline, setTimeline] = createSignal<CaseEvent[]>([]);

    const location = () =>
        [street().trim(), town().trim()].filter(Boolean).join(", ") || `Near: ${landmark().trim()}`;

    function check(event: Event) {
        event.preventDefault();
        const e: Errors = {};
        if (!street().trim() && !landmark().trim())
            e.street = "Enter a street address, or describe a landmark near the light";
        if (!problem()) e.problem = "Choose what is wrong with the light";
        if (email().trim() && !email().includes("@"))
            e.email = "Enter an email address in the correct format, like name@example.com";
        setErrors(e);
        if (Object.keys(e).length) return focus("report-error-summary");
        setStep("check");
        focus("step-heading");
    }

    function submit() {
        setSubmitError("");
        if (!serviceAccepts()) {
            // Nothing was received, so there is no reference and no receipt.
            setSubmitError(
                "The council's service did not accept the report. Nothing has been sent. Try again, or call 0300 000 0000 (invented).",
            );
            return focus("submit-error");
        }
        setReference("SL-20481");
        setEmailSent(email().trim() ? emailWorks() : null);
        setTimeline([{ at: "2026-12-01T09:12", words: "Reported by a resident" }]);
        setCaseOpen(true);
        setStep("case");
        focus("step-heading");
    }

    const transfer = () =>
        setTimeline((t) => [
            ...t,
            {
                at: "2026-12-02T08:30",
                words: "Transferred from the Highways office to the street lighting contractor (invented)",
            },
        ]);
    function repaired() {
        setTimeline((t) => [
            ...t,
            { at: "2026-12-04T15:00", words: "Contractor marked it repaired" },
        ]);
        setCaseOpen(false);
    }
    function notFixed() {
        setTimeline((t) => [
            ...t,
            {
                at: "2026-12-05T19:40",
                words: "Resident replied: the light is still not working. Reopened.",
            },
        ]);
        setCaseOpen(true);
    }

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Report a streetlight</h1>
            <p>An invented council service. Use made-up details.</p>

            <fieldset class="fieldset">
                <legend>Simulate the service</legend>
                <label>
                    <input
                        type="checkbox"
                        checked={serviceAccepts()}
                        defaultChecked={serviceAccepts()}
                        onChange={(e) => setServiceAccepts(e.currentTarget.checked)}
                    />{" "}
                    The service accepts reports
                </label>
                <label>
                    <input
                        type="checkbox"
                        checked={emailWorks()}
                        defaultChecked={emailWorks()}
                        onChange={(e) => setEmailWorks(e.currentTarget.checked)}
                    />{" "}
                    Confirmation emails are delivered
                </label>
            </fieldset>

            <Show when={step() === "report"}>
                <h2
                    id="step-heading"
                    tabindex="-1"
                >
                    Where is the light, and what is wrong?
                </h2>
                <Show when={Object.keys(errors()).length > 0}>
                    <ErrorSummary
                        title="There is a problem"
                        id="report-error-summary"
                    >
                        <ul>
                            <For each={Object.entries(errors())}>
                                {([field, message]) => (
                                    <li>
                                        <a href={`#${field}`}>{message}</a>
                                    </li>
                                )}
                            </For>
                        </ul>
                    </ErrorSummary>
                </Show>
                <form
                    novalidate
                    onSubmit={check}
                >
                    <AddressInput label="Address near the light">
                        <p>
                            <label for="street">Street address</label>
                            <Show when={errors().street}>
                                <span
                                    class="error-message"
                                    id="street-error"
                                >
                                    {errors().street}
                                </span>
                            </Show>
                            <input
                                id="street"
                                class="text-input"
                                autocomplete="off"
                                value={street()}
                                defaultValue={street()}
                                onInput={(e) => setStreet(e.currentTarget.value)}
                                aria-invalid={errors().street ? "true" : undefined}
                                aria-describedby={errors().street ? "street-error" : undefined}
                            />
                        </p>
                        <p>
                            <label for="town">Town</label>
                            <input
                                id="town"
                                class="text-input"
                                autocomplete="off"
                                value={town()}
                                defaultValue={town()}
                                onInput={(e) => setTown(e.currentTarget.value)}
                            />
                        </p>
                    </AddressInput>
                    <p>
                        <label for="landmark">Or describe a landmark near it</label>
                        <span
                            class="hint"
                            id="landmark-hint"
                        >
                            For example: the path behind the library, by the third bench
                        </span>
                        <input
                            id="landmark"
                            class="text-input"
                            aria-describedby="landmark-hint"
                            value={landmark()}
                            defaultValue={landmark()}
                            onInput={(e) => setLandmark(e.currentTarget.value)}
                        />
                    </p>
                    <p>
                        <label for="problem">What is wrong</label>
                        <Show when={errors().problem}>
                            <span
                                class="error-message"
                                id="problem-error"
                            >
                                {errors().problem}
                            </span>
                        </Show>
                        <select
                            id="problem"
                            class="select"
                            value={problem()}
                            onChange={(e) => setProblem(e.currentTarget.value)}
                            aria-invalid={errors().problem ? "true" : undefined}
                            aria-describedby={errors().problem ? "problem-error" : undefined}
                        >
                            <option value="">Choose</option>
                            <For each={Object.entries(PROBLEMS)}>
                                {([value, words]) => <option value={value}>{words}</option>}
                            </For>
                        </select>
                    </p>
                    <p>
                        <label for="name">Your name (only the council sees it)</label>
                        <input
                            id="name"
                            class="text-input"
                            autocomplete="name"
                            value={name()}
                            defaultValue={name()}
                            onInput={(e) => setName(e.currentTarget.value)}
                        />
                    </p>
                    <p>
                        <label for="email">Email for your receipt (only the council sees it)</label>
                        <Show when={errors().email}>
                            <span
                                class="error-message"
                                id="email-error"
                            >
                                {errors().email}
                            </span>
                        </Show>
                        <input
                            id="email"
                            type="email"
                            class="text-input"
                            autocomplete="email"
                            value={email()}
                            defaultValue={email()}
                            onInput={(e) => setEmail(e.currentTarget.value)}
                            aria-invalid={errors().email ? "true" : undefined}
                            aria-describedby={errors().email ? "email-error" : undefined}
                        />
                    </p>
                    <button
                        type="submit"
                        class="button"
                    >
                        Continue
                    </button>
                </form>
            </Show>

            <Show when={step() === "check"}>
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
                    <SummaryListItem term="Location">{location()}</SummaryListItem>
                    <SummaryListItem term="Problem">{PROBLEMS[problem()]}</SummaryListItem>
                </SummaryList>
                <h3>What the council receives</h3>
                <SummaryList
                    label="What the council receives"
                    class="report-council-preview"
                >
                    <SummaryListItem term="Location">{location()}</SummaryListItem>
                    <SummaryListItem term="Problem">{PROBLEMS[problem()]}</SummaryListItem>
                    <SummaryListItem term="Name">{name().trim() || "Not given"}</SummaryListItem>
                    <SummaryListItem term="Email">
                        {email().trim() || "Not given: no receipt by email"}
                    </SummaryListItem>
                </SummaryList>
                <Show when={submitError()}>
                    <p
                        id="submit-error"
                        class="error-message"
                        tabindex="-1"
                        role="alert"
                    >
                        {submitError()}
                    </p>
                </Show>
                <p>
                    <button
                        type="button"
                        class="button"
                        onClick={() => {
                            setStep("report");
                            focus("step-heading");
                        }}
                    >
                        Change your report
                    </button>{" "}
                    <button
                        type="button"
                        class="button"
                        onClick={submit}
                    >
                        Send the report
                    </button>
                </p>
            </Show>

            <Show when={step() === "case"}>
                <h2
                    id="step-heading"
                    tabindex="-1"
                >
                    Report received
                </h2>
                <dl class="report-receipt">
                    <div>
                        <dt>Reference</dt>
                        <dd>{reference()}</dd>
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
                            {emailSent() === null
                                ? "No email given, so no email was sent. Keep your reference."
                                : emailSent()
                                  ? `A copy was sent to ${email().trim()}.`
                                  : "We could not send the email. Your report is still open; keep your reference."}
                        </dd>
                    </div>
                    <div>
                        <dt>Status</dt>
                        <dd class="report-status">{caseOpen() ? "Open" : "Marked repaired"}</dd>
                    </div>
                </dl>

                <p>
                    <label for="audience">Show the case as seen by</label>
                    <select
                        id="audience"
                        class="select"
                        value={audience()}
                        onChange={(e) => setAudience(e.currentTarget.value as "public" | "council")}
                    >
                        <option value="public">the public</option>
                        <option value="council">the council</option>
                    </select>
                </p>
                <section
                    class="report-case"
                    aria-labelledby="case-heading"
                    data-audience={audience()}
                >
                    <h3 id="case-heading">Case {reference()}</h3>
                    <p>
                        Location: {location()}. Problem: {PROBLEMS[problem()]}.
                    </p>
                    <Show when={audience() === "council"}>
                        <p class="report-private">
                            Reported by {name().trim() || "a resident who gave no name"}
                            {email().trim() ? `, ${email().trim()}` : ""}
                        </p>
                    </Show>
                    <TimelineList label={`History of case ${reference()}`}>
                        <For each={timeline()}>
                            {(e) => (
                                <TimelineListItem
                                    datetime={e.at}
                                    heading={stamp(e.at)}
                                >
                                    {e.words}
                                </TimelineListItem>
                            )}
                        </For>
                    </TimelineList>
                </section>

                <fieldset class="fieldset">
                    <legend>What happens next (simulated)</legend>
                    <button
                        type="button"
                        class="button"
                        onClick={transfer}
                    >
                        The council transfers it
                    </button>{" "}
                    <button
                        type="button"
                        class="button"
                        onClick={repaired}
                    >
                        The contractor marks it repaired
                    </button>{" "}
                    <Show when={!caseOpen()}>
                        <button
                            type="button"
                            class="button"
                            onClick={notFixed}
                        >
                            The light is still not working
                        </button>
                    </Show>
                </fieldset>
            </Show>
        </main>
    );
}
