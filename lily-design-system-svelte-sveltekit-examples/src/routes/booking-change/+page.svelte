<script lang="ts">
    // A booking that changes (tasks.md P53-T12, from the WelshPAS and NHS Wales App audit). One invented appointment seen by the
    // patient and by a clinic clerk. The patient asks to move it and needs a Welsh interpreter. The first alternative is taken
    // by someone else before they accept it, so that rebooking fails and the appointment does not change; the second
    // succeeds. The original stays visible as "moved from", the clinic's time zone is said beside every time, and the
    // interpreter's status is shown apart from the time, never folded into it. A patient view that cannot load offers a way
    // to recover and never says the visit was cancelled. e2e/booking-change.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import { onMount, tick } from "svelte";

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

    let view: "patient" | "clerk" = $state("patient");
    let patientViewFails = $state(false);
    let loaded = $state(true);
    let current = $state(ORIGINAL);
    let movedFrom: string | null = $state(null);
    let requested = $state(false);
    let choice = $state("");
    let interpreter: "requested" | "confirmed" = $state("requested");
    let outcome = $state("");
    let outcomeIsError = $state(false);
    let history: string[] = $state([`Booked for ${format(ORIGINAL)}`]);
    let ready = $state(false);
    let heading: HTMLHeadingElement | undefined = $state();
    onMount(() => (ready = true));

    function requestMove() {
        requested = true;
        history = [...history, "Patient asked to move it, with a Welsh interpreter"];
    }

    async function accept(event: SubmitEvent) {
        event.preventDefault();
        const slot = ALTERNATIVES.find((s) => s.id === choice);
        if (!slot) {
            outcomeIsError = true;
            outcome = "Choose a new time";
            return;
        }
        if (!slot.available) {
            outcomeIsError = true;
            outcome = `${format(slot.at)} was taken before you accepted it. Your appointment has not changed: it is still ${format(current)}, ${ZONE_WORDS}.`;
            history = [...history, `Move to ${format(slot.at)} failed: taken first`];
            choice = "";
            return;
        }
        movedFrom = current;
        current = slot.at;
        requested = false;
        outcomeIsError = false;
        outcome = `Moved to ${format(slot.at)}, ${ZONE_WORDS}`;
        history = [...history, `Moved to ${format(slot.at)}`];
        await tick();
        heading?.focus();
    }

    function switchView(next: "patient" | "clerk") {
        view = next;
        loaded = !(next === "patient" && patientViewFails);
    }

    function retry() {
        loaded = !patientViewFails;
    }
</script>

<svelte:head>
    <title>A booking that changes — Lily Design System</title>
</svelte:head>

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
                value={view}
                onchange={(e) =>
                    switchView((e.currentTarget as HTMLSelectElement).value as "patient" | "clerk")}
            >
                <option value="patient">The patient</option>
                <option value="clerk">A clinic clerk</option>
            </select>
        </p>
        <p>
            <label
                ><input
                    type="checkbox"
                    bind:checked={patientViewFails}
                /> The patient's view fails to load</label
            >
        </p>
    </fieldset>

    {#if view === "patient" && !loaded}
        <section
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
                disabled={!ready}
                onclick={retry}>Try again</button
            >
        </section>
    {:else}
        <section
            class="booking-change-appointment"
            aria-labelledby="booking-heading"
        >
            <h2
                id="booking-heading"
                tabindex="-1"
                bind:this={heading}
            >
                {view === "patient" ? "Your appointment" : "Appointment for JONES, Mary (invented)"}
            </h2>
            <dl>
                <div>
                    <dt>When</dt>
                    <dd class="booking-change-when">
                        <time datetime={current}>{format(current)}</time>, {ZONE_WORDS} (the clinic's
                        time zone)
                    </dd>
                </div>
                {#if movedFrom}
                    <div>
                        <dt>Moved from</dt>
                        <dd class="booking-change-moved-from">
                            <del><time datetime={movedFrom}>{format(movedFrom)}</time></del>, {ZONE_WORDS}
                        </dd>
                    </div>
                {/if}
                <div>
                    <dt>Where</dt>
                    <dd>Riverside Clinic, Cardiff (invented)</dd>
                </div>
                <div>
                    <dt>Welsh interpreter</dt>
                    <dd
                        class="booking-change-interpreter"
                        data-status={interpreter}
                    >
                        {interpreter === "confirmed" ? "Confirmed" : "Requested, not yet confirmed"}
                    </dd>
                </div>
            </dl>

            {#if view === "clerk"}
                <p>
                    <label for="interpreter-status">Interpreter service</label>
                    <select
                        id="interpreter-status"
                        class="select"
                        bind:value={interpreter}
                    >
                        <option value="requested">has not confirmed</option>
                        <option value="confirmed">has confirmed</option>
                    </select>
                </p>
                <h3>History</h3>
                <ol class="booking-change-history">
                    {#each history as entry, i (i)}<li>{entry}</li>{/each}
                </ol>
            {:else if !requested}
                <button
                    type="button"
                    class="button"
                    disabled={!ready}
                    onclick={requestMove}>Ask to move this appointment</button
                >
            {:else}
                <form
                    novalidate
                    onsubmit={accept}
                >
                    <fieldset class="fieldset">
                        <legend>Choose a new time ({ZONE_WORDS})</legend>
                        {#each ALTERNATIVES as slot (slot.id)}
                            <label>
                                <input
                                    type="radio"
                                    name="new-time"
                                    value={slot.id}
                                    bind:group={choice}
                                />
                                <time datetime={slot.at}>{format(slot.at)}</time>
                            </label>
                        {/each}
                    </fieldset>
                    <button
                        type="submit"
                        class="button"
                        disabled={!ready}>Accept this time</button
                    >
                </form>
            {/if}
        </section>
    {/if}

    <p
        class="booking-change-outcome"
        role="status"
        data-error={outcomeIsError ? "" : undefined}
    >
        {outcome}
    </p>
</main>
