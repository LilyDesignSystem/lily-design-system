import type { JSX } from "@solidjs/web";
import { For, Show, createSignal } from "solid-js";
import { BackLink } from "@lilydesignsystem/solid-headless";

// A booking that changes (tasks.md P53-T12, from the WelshPAS and NHS Wales App audit), ported from the SvelteKit reference as in
// the React app. One invented appointment seen by the patient and by a clinic clerk. The patient asks to move it and needs a Welsh
// interpreter. The first alternative is taken by someone else before they accept it, so that rebooking fails and the appointment
// does not change; the second succeeds. The original stays visible as "moved from", the clinic's time zone is said beside every
// time, and the interpreter's status is shown apart from the time, never folded into it. A patient view that cannot load offers a
// way to recover and never says the visit was cancelled. e2e/booking-change.spec.ts checks it.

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

export default function BookingChange(): JSX.Element {
    const [view, setView] = createSignal<"patient" | "clerk">("patient");
    const [patientViewFails, setPatientViewFails] = createSignal(false);
    const [loaded, setLoaded] = createSignal(true);
    const [current, setCurrent] = createSignal(ORIGINAL);
    const [movedFrom, setMovedFrom] = createSignal<string | null>(null);
    const [requested, setRequested] = createSignal(false);
    const [choice, setChoice] = createSignal("");
    const [interpreter, setInterpreter] = createSignal<"requested" | "confirmed">("requested");
    const [outcome, setOutcome] = createSignal("");
    const [outcomeIsError, setOutcomeIsError] = createSignal(false);
    const [history, setHistory] = createSignal([`Booked for ${format(ORIGINAL)}`]);
    let heading: HTMLHeadingElement | undefined;

    function requestMove() {
        setRequested(true);
        setHistory((h) => [...h, "Patient asked to move it, with a Welsh interpreter"]);
    }

    function accept(event: Event) {
        event.preventDefault();
        const slot = ALTERNATIVES.find((s) => s.id === choice());
        if (!slot) {
            setOutcomeIsError(true);
            setOutcome("Choose a new time");
            return;
        }
        if (!slot.available) {
            // The appointment does not change when the move fails.
            setOutcomeIsError(true);
            setOutcome(
                `${format(slot.at)} was taken before you accepted it. Your appointment has not changed: it is still ${format(current())}, ${ZONE_WORDS}.`,
            );
            setHistory((h) => [...h, `Move to ${format(slot.at)} failed: taken first`]);
            setChoice("");
            return;
        }
        setMovedFrom(current());
        setCurrent(slot.at);
        setRequested(false);
        setOutcomeIsError(false);
        setOutcome(`Moved to ${format(slot.at)}, ${ZONE_WORDS}`);
        setHistory((h) => [...h, `Moved to ${format(slot.at)}`]);
        // Focus goes to the appointment's heading, which now says the new time.
        setTimeout(() => heading?.focus());
    }

    function switchView(next: "patient" | "clerk") {
        setView(next);
        setLoaded(!(next === "patient" && patientViewFails()));
    }

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>A booking that changes</h1>
            <p>One invented appointment, seen by the patient and by a clinic clerk.</p>

            <fieldset class="fieldset">
                <legend>Simulate</legend>
                <p>
                    <label for="booking-view">View as</label>
                    <select
                        id="booking-view"
                        class="select"
                        value={view()}
                        onChange={(e) => switchView(e.currentTarget.value as "patient" | "clerk")}
                    >
                        <option value="patient">The patient</option>
                        <option value="clerk">A clinic clerk</option>
                    </select>
                </p>
                <p>
                    <label>
                        <input
                            type="checkbox"
                            checked={patientViewFails()}
                            defaultChecked={patientViewFails()}
                            onChange={(e) => setPatientViewFails(e.currentTarget.checked)}
                        />{" "}
                        The patient's view fails to load
                    </label>
                </p>
            </fieldset>

            <Show
                when={!(view() === "patient" && !loaded())}
                fallback={
                    <section
                        class="booking-change-unavailable"
                        aria-labelledby="booking-unavailable-heading"
                    >
                        <h2 id="booking-unavailable-heading">We could not load your appointment</h2>
                        <p>
                            This does not mean anything has changed. Try again, or call the clinic
                            on 029 2000 0000 (invented).
                        </p>
                        <button
                            type="button"
                            class="button"
                            onClick={() => setLoaded(!patientViewFails())}
                        >
                            Try again
                        </button>
                    </section>
                }
            >
                <section
                    class="booking-change-appointment"
                    aria-labelledby="booking-heading"
                >
                    <h2
                        id="booking-heading"
                        tabindex="-1"
                        ref={(el) => (heading = el)}
                    >
                        {view() === "patient"
                            ? "Your appointment"
                            : "Appointment for JONES, Mary (invented)"}
                    </h2>
                    <dl>
                        <div>
                            <dt>When</dt>
                            <dd class="booking-change-when">
                                <time datetime={current()}>{format(current())}</time>, {ZONE_WORDS}{" "}
                                (the clinic's time zone)
                            </dd>
                        </div>
                        <Show when={movedFrom()}>
                            {(from) => (
                                <div>
                                    <dt>Moved from</dt>
                                    <dd class="booking-change-moved-from">
                                        <del>
                                            <time datetime={from()}>{format(from())}</time>
                                        </del>
                                        , {ZONE_WORDS}
                                    </dd>
                                </div>
                            )}
                        </Show>
                        <div>
                            <dt>Where</dt>
                            <dd>Riverside Clinic, Cardiff (invented)</dd>
                        </div>
                        <div>
                            <dt>Welsh interpreter</dt>
                            <dd
                                class="booking-change-interpreter"
                                data-status={interpreter()}
                            >
                                {interpreter() === "confirmed"
                                    ? "Confirmed"
                                    : "Requested, not yet confirmed"}
                            </dd>
                        </div>
                    </dl>

                    <Show when={view() === "clerk"}>
                        <p>
                            <label for="interpreter-status">Interpreter service</label>
                            <select
                                id="interpreter-status"
                                class="select"
                                value={interpreter()}
                                onChange={(e) =>
                                    setInterpreter(
                                        e.currentTarget.value as "requested" | "confirmed",
                                    )
                                }
                            >
                                <option value="requested">has not confirmed</option>
                                <option value="confirmed">has confirmed</option>
                            </select>
                        </p>
                        <h3>History</h3>
                        <ol class="booking-change-history">
                            <For each={history()}>{(entry) => <li>{entry}</li>}</For>
                        </ol>
                    </Show>
                    <Show when={view() === "patient" && !requested()}>
                        <button
                            type="button"
                            class="button"
                            onClick={requestMove}
                        >
                            Ask to move this appointment
                        </button>
                    </Show>
                    <Show when={view() === "patient" && requested()}>
                        <form
                            novalidate
                            onSubmit={accept}
                        >
                            <fieldset class="fieldset">
                                <legend>Choose a new time ({ZONE_WORDS})</legend>
                                <For each={ALTERNATIVES}>
                                    {(slot) => (
                                        <label>
                                            <input
                                                type="radio"
                                                name="new-time"
                                                value={slot.id}
                                                checked={choice() === slot.id}
                                                defaultChecked={choice() === slot.id}
                                                onChange={() => setChoice(slot.id)}
                                            />{" "}
                                            <time datetime={slot.at}>{format(slot.at)}</time>
                                        </label>
                                    )}
                                </For>
                            </fieldset>
                            <button
                                type="submit"
                                class="button"
                            >
                                Accept this time
                            </button>
                        </form>
                    </Show>
                </section>
            </Show>

            <p
                class="booking-change-outcome"
                role="status"
                data-error={outcomeIsError() ? "" : undefined}
            >
                {outcome()}
            </p>
        </main>
    );
}
