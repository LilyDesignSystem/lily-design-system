<script lang="ts">
    // A resident report, its receipt and a right of reply (tasks.md P54-T4). An invented council's streetlight report: a postal
    // address or a written landmark (no map needed), an error summary, check your answers with a preview of what the public
    // sees and what the council receives, and a receipt naming the office, the reference, the next contact and an assisted
    // route, shown only once the (simulated) service accepts the report. The case's timeline shows a transfer and the
    // resident saying the repair did not work, which reopens it. A failed confirmation email leaves the case open, and the
    // public view never shows the resident's name or contact details. e2e/report-a-streetlight.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import AddressInput from "#lib/components/AddressInput/AddressInput.svelte";
    import ErrorSummary from "#lib/components/ErrorSummary/ErrorSummary.svelte";
    import SummaryList from "#lib/components/SummaryList/SummaryList.svelte";
    import SummaryListItem from "#lib/components/SummaryListItem/SummaryListItem.svelte";
    import TimelineList from "#lib/components/TimelineList/TimelineList.svelte";
    import TimelineListItem from "#lib/components/TimelineListItem/TimelineListItem.svelte";
    import { onMount, tick } from "svelte";

    type Step = "report" | "check" | "case";
    let step: Step = $state("report");
    let street = $state("");
    let town = $state("");
    let landmark = $state("");
    let problem = $state("");
    let name = $state("");
    let email = $state("");
    let errors: Record<string, string> = $state({});

    // Simulation of the service.
    let serviceAccepts = $state(true);
    let emailWorks = $state(true);
    let submitError = $state("");
    let reference = $state("");
    let emailSent: boolean | null = $state(null);
    let caseOpen = $state(true);
    let audience: "public" | "council" = $state("public");
    type Event = { at: string; words: string };
    let timeline: Event[] = $state([]);
    let ready = $state(false);
    onMount(() => (ready = true));

    const PROBLEMS: Record<string, string> = {
        out: "The light is out",
        "day-on": "The light is on during the day",
        damaged: "The column is damaged",
    };
    const location = $derived(
        [street.trim(), town.trim()].filter(Boolean).join(", ") || `Near: ${landmark.trim()}`,
    );

    async function focus(id: string) {
        await tick();
        document.getElementById(id)?.focus();
    }

    function check(event: SubmitEvent) {
        event.preventDefault();
        const e: Record<string, string> = {};
        if (!street.trim() && !landmark.trim())
            e.street = "Enter a street address, or describe a landmark near the light";
        if (!problem) e.problem = "Choose what is wrong with the light";
        if (email.trim() && !email.includes("@"))
            e.email = "Enter an email address in the correct format, like name@example.com";
        errors = e;
        if (Object.keys(e).length) return void focus("report-error-summary");
        step = "check";
        void focus("step-heading");
    }

    function submit() {
        submitError = "";
        if (!serviceAccepts) {
            // Nothing was received, so there is no reference and no receipt.
            submitError =
                "The council's service did not accept the report. Nothing has been sent. Try again, or call 0300 000 0000 (invented).";
            return void focus("submit-error");
        }
        reference = "SL-20481";
        emailSent = email.trim() ? emailWorks : null;
        timeline = [{ at: "2026-12-01T09:12", words: "Reported by a resident" }];
        caseOpen = true;
        step = "case";
        void focus("step-heading");
    }

    function transfer() {
        timeline = [
            ...timeline,
            {
                at: "2026-12-02T08:30",
                words: "Transferred from the Highways office to the street lighting contractor (invented)",
            },
        ];
    }
    function repaired() {
        timeline = [
            ...timeline,
            { at: "2026-12-04T15:00", words: "Contractor marked it repaired" },
        ];
        caseOpen = false;
    }
    function notFixed() {
        timeline = [
            ...timeline,
            {
                at: "2026-12-05T19:40",
                words: "Resident replied: the light is still not working. Reopened.",
            },
        ];
        caseOpen = true;
    }
    const stamp = (iso: string) =>
        new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "UTC",
        }).format(new Date(iso + "Z"));
</script>

<svelte:head>
    <title>Report a streetlight — Lily Design System</title>
</svelte:head>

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
                bind:checked={serviceAccepts}
            /> The service accepts reports</label
        >
        <label
            ><input
                type="checkbox"
                bind:checked={emailWorks}
            /> Confirmation emails are delivered</label
        >
    </fieldset>

    {#if step === "report"}
        <h2
            id="step-heading"
            tabindex="-1"
        >
            Where is the light, and what is wrong?
        </h2>
        {#if Object.keys(errors).length}
            <ErrorSummary
                title="There is a problem"
                id="report-error-summary"
            >
                <ul>
                    {#each Object.entries(errors) as [field, message] (field)}
                        <li><a href={`#${field}`}>{message}</a></li>
                    {/each}
                </ul>
            </ErrorSummary>
        {/if}
        <form
            novalidate
            onsubmit={check}
        >
            <AddressInput label="Address near the light">
                <p>
                    <label for="street">Street address</label>
                    {#if errors.street}<span
                            class="error-message"
                            id="street-error">{errors.street}</span
                        >{/if}
                    <input
                        id="street"
                        class="text-input"
                        autocomplete="off"
                        bind:value={street}
                        aria-invalid={errors.street ? "true" : undefined}
                        aria-describedby={errors.street ? "street-error" : undefined}
                    />
                </p>
                <p>
                    <label for="town">Town</label>
                    <input
                        id="town"
                        class="text-input"
                        autocomplete="off"
                        bind:value={town}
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
                    bind:value={landmark}
                />
            </p>
            <p>
                <label for="problem">What is wrong</label>
                {#if errors.problem}<span
                        class="error-message"
                        id="problem-error">{errors.problem}</span
                    >{/if}
                <select
                    id="problem"
                    class="select"
                    bind:value={problem}
                    aria-invalid={errors.problem ? "true" : undefined}
                    aria-describedby={errors.problem ? "problem-error" : undefined}
                >
                    <option value="">Choose</option>
                    {#each Object.entries(PROBLEMS) as [value, words] (value)}<option {value}
                            >{words}</option
                        >{/each}
                </select>
            </p>
            <p>
                <label for="name">Your name (only the council sees it)</label>
                <input
                    id="name"
                    class="text-input"
                    autocomplete="name"
                    bind:value={name}
                />
            </p>
            <p>
                <label for="email">Email for your receipt (only the council sees it)</label>
                {#if errors.email}<span
                        class="error-message"
                        id="email-error">{errors.email}</span
                    >{/if}
                <input
                    id="email"
                    type="email"
                    class="text-input"
                    autocomplete="email"
                    bind:value={email}
                    aria-invalid={errors.email ? "true" : undefined}
                    aria-describedby={errors.email ? "email-error" : undefined}
                />
            </p>
            <button
                type="submit"
                class="button"
                disabled={!ready}>Continue</button
            >
        </form>
    {:else if step === "check"}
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
            <SummaryListItem term="Location">{location}</SummaryListItem>
            <SummaryListItem term="Problem">{PROBLEMS[problem]}</SummaryListItem>
        </SummaryList>
        <h3>What the council receives</h3>
        <SummaryList
            label="What the council receives"
            class="report-council-preview"
        >
            <SummaryListItem term="Location">{location}</SummaryListItem>
            <SummaryListItem term="Problem">{PROBLEMS[problem]}</SummaryListItem>
            <SummaryListItem term="Name">{name.trim() || "Not given"}</SummaryListItem>
            <SummaryListItem term="Email"
                >{email.trim() || "Not given: no receipt by email"}</SummaryListItem
            >
        </SummaryList>
        {#if submitError}<p
                id="submit-error"
                class="error-message"
                tabindex="-1"
                role="alert"
            >
                {submitError}
            </p>{/if}
        <p>
            <button
                type="button"
                class="button"
                onclick={() => {
                    step = "report";
                    void focus("step-heading");
                }}>Change your report</button
            >
            <button
                type="button"
                class="button"
                disabled={!ready}
                onclick={submit}>Send the report</button
            >
        </p>
    {:else}
        <h2
            id="step-heading"
            tabindex="-1"
        >
            Report received
        </h2>
        <dl class="report-receipt">
            <div>
                <dt>Reference</dt>
                <dd>{reference}</dd>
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
                    {emailSent === null
                        ? "No email given, so no email was sent. Keep your reference."
                        : emailSent
                          ? `A copy was sent to ${email.trim()}.`
                          : "We could not send the email. Your report is still open; keep your reference."}
                </dd>
            </div>
            <div>
                <dt>Status</dt>
                <dd class="report-status">{caseOpen ? "Open" : "Marked repaired"}</dd>
            </div>
        </dl>

        <p>
            <label for="audience">Show the case as seen by</label>
            <select
                id="audience"
                class="select"
                bind:value={audience}
            >
                <option value="public">the public</option>
                <option value="council">the council</option>
            </select>
        </p>
        <section
            class="report-case"
            aria-labelledby="case-heading"
            data-audience={audience}
        >
            <h3 id="case-heading">Case {reference}</h3>
            <p>Location: {location}. Problem: {PROBLEMS[problem]}.</p>
            {#if audience === "council"}
                <p class="report-private">
                    Reported by {name.trim() || "a resident who gave no name"}{email.trim()
                        ? `, ${email.trim()}`
                        : ""}
                </p>
            {/if}
            <TimelineList label={`History of case ${reference}`}>
                {#each timeline as e (e.at)}
                    <TimelineListItem
                        datetime={e.at}
                        heading={stamp(e.at)}>{e.words}</TimelineListItem
                    >
                {/each}
            </TimelineList>
        </section>

        <fieldset class="fieldset">
            <legend>What happens next (simulated)</legend>
            <button
                type="button"
                class="button"
                onclick={transfer}>The council transfers it</button
            >
            <button
                type="button"
                class="button"
                onclick={repaired}>The contractor marks it repaired</button
            >
            {#if !caseOpen}
                <button
                    type="button"
                    class="button"
                    onclick={notFixed}>The light is still not working</button
                >
            {/if}
        </fieldset>
    {/if}
</main>
