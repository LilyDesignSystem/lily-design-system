"use client";

// A booking that changes (tasks.md P53-T12, from the WelshPAS and NHS Wales App audit), ported from the SvelteKit reference. One
// invented appointment seen by the patient and by a clinic clerk. The patient asks to move it and needs a Welsh interpreter. The
// first alternative is taken by someone else before they accept it, so that rebooking fails and the appointment does not change;
// the second succeeds. The original stays visible as "moved from", the clinic's time zone is said beside every time, and the
// interpreter's status is shown apart from the time, never folded into it. A patient view that cannot load offers a way to
// recover and never says the visit was cancelled. e2e/booking-change.spec.ts checks it.

import { useEffect, useRef, useState, type FormEvent } from "react";
import BackLink from "@lily/BackLink";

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

export default function BookingChangePage() {
    const [view, setView] = useState<"patient" | "clerk">("patient");
    const [patientViewFails, setPatientViewFails] = useState(false);
    const [loaded, setLoaded] = useState(true);
    const [current, setCurrent] = useState(ORIGINAL);
    const [movedFrom, setMovedFrom] = useState<string | null>(null);
    const [requested, setRequested] = useState(false);
    const [choice, setChoice] = useState("");
    const [interpreter, setInterpreter] = useState<"requested" | "confirmed">("requested");
    const [outcome, setOutcome] = useState("");
    const [outcomeIsError, setOutcomeIsError] = useState(false);
    const [history, setHistory] = useState<string[]>([`Booked for ${format(ORIGINAL)}`]);
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);
    // After a move, focus goes to the appointment's heading, which now says the new time.
    const heading = useRef<HTMLHeadingElement>(null);
    const [moves, setMoves] = useState(0);
    useEffect(() => {
        if (moves > 0) heading.current?.focus();
    }, [moves]);

    function requestMove() {
        setRequested(true);
        setHistory((h) => [...h, "Patient asked to move it, with a Welsh interpreter"]);
    }

    function accept(event: FormEvent) {
        event.preventDefault();
        const slot = ALTERNATIVES.find((s) => s.id === choice);
        if (!slot) {
            setOutcomeIsError(true);
            setOutcome("Choose a new time");
            return;
        }
        if (!slot.available) {
            setOutcomeIsError(true);
            setOutcome(
                `${format(slot.at)} was taken before you accepted it. Your appointment has not changed: it is still ${format(current)}, ${ZONE_WORDS}.`,
            );
            setHistory((h) => [...h, `Move to ${format(slot.at)} failed: taken first`]);
            setChoice("");
            return;
        }
        setMovedFrom(current);
        setCurrent(slot.at);
        setRequested(false);
        setOutcomeIsError(false);
        setOutcome(`Moved to ${format(slot.at)}, ${ZONE_WORDS}`);
        setHistory((h) => [...h, `Moved to ${format(slot.at)}`]);
        setMoves((n) => n + 1);
    }

    function switchView(next: "patient" | "clerk") {
        setView(next);
        setLoaded(!(next === "patient" && patientViewFails));
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>A booking that changes</h1>

            <p>One invented appointment, seen by the patient and by a clinic clerk.</p>

            <fieldset className="fieldset">
                <legend>Simulate</legend>
                <p>
                    <label htmlFor="booking-view">View as</label>
                    <select
                        id="booking-view"
                        className="select"
                        value={view}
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
                            checked={patientViewFails}
                            onChange={(e) => setPatientViewFails(e.currentTarget.checked)}
                        />{" "}
                        The patient&apos;s view fails to load
                    </label>
                </p>
            </fieldset>

            {view === "patient" && !loaded ? (
                <section
                    className="booking-change-unavailable"
                    aria-labelledby="booking-unavailable-heading"
                >
                    <h2 id="booking-unavailable-heading">We could not load your appointment</h2>
                    <p>
                        This does not mean anything has changed. Try again, or call the clinic on
                        029 2000 0000 (invented).
                    </p>
                    <button
                        type="button"
                        className="button"
                        disabled={!ready}
                        onClick={() => setLoaded(!patientViewFails)}
                    >
                        Try again
                    </button>
                </section>
            ) : (
                <section
                    className="booking-change-appointment"
                    aria-labelledby="booking-heading"
                >
                    <h2
                        id="booking-heading"
                        tabIndex={-1}
                        ref={heading}
                    >
                        {view === "patient"
                            ? "Your appointment"
                            : "Appointment for JONES, Mary (invented)"}
                    </h2>
                    <dl>
                        <div>
                            <dt>When</dt>
                            <dd className="booking-change-when">
                                <time dateTime={current}>{format(current)}</time>, {ZONE_WORDS} (the
                                clinic&apos;s time zone)
                            </dd>
                        </div>
                        {movedFrom && (
                            <div>
                                <dt>Moved from</dt>
                                <dd className="booking-change-moved-from">
                                    <del>
                                        <time dateTime={movedFrom}>{format(movedFrom)}</time>
                                    </del>
                                    , {ZONE_WORDS}
                                </dd>
                            </div>
                        )}
                        <div>
                            <dt>Where</dt>
                            <dd>Riverside Clinic, Cardiff (invented)</dd>
                        </div>
                        <div>
                            <dt>Welsh interpreter</dt>
                            <dd
                                className="booking-change-interpreter"
                                data-status={interpreter}
                            >
                                {interpreter === "confirmed"
                                    ? "Confirmed"
                                    : "Requested, not yet confirmed"}
                            </dd>
                        </div>
                    </dl>

                    {view === "clerk" ? (
                        <>
                            <p>
                                <label htmlFor="interpreter-status">Interpreter service</label>
                                <select
                                    id="interpreter-status"
                                    className="select"
                                    value={interpreter}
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
                            <ol className="booking-change-history">
                                {history.map((entry, i) => (
                                    <li key={i}>{entry}</li>
                                ))}
                            </ol>
                        </>
                    ) : !requested ? (
                        <button
                            type="button"
                            className="button"
                            disabled={!ready}
                            onClick={requestMove}
                        >
                            Ask to move this appointment
                        </button>
                    ) : (
                        <form
                            noValidate
                            onSubmit={accept}
                        >
                            <fieldset className="fieldset">
                                <legend>Choose a new time ({ZONE_WORDS})</legend>
                                {ALTERNATIVES.map((slot) => (
                                    <label key={slot.id}>
                                        <input
                                            type="radio"
                                            name="new-time"
                                            value={slot.id}
                                            checked={choice === slot.id}
                                            onChange={() => setChoice(slot.id)}
                                        />{" "}
                                        <time dateTime={slot.at}>{format(slot.at)}</time>
                                    </label>
                                ))}
                            </fieldset>
                            <button
                                type="submit"
                                className="button"
                                disabled={!ready}
                            >
                                Accept this time
                            </button>
                        </form>
                    )}
                </section>
            )}

            <p
                className="booking-change-outcome"
                role="status"
                data-error={outcomeIsError ? "" : undefined}
            >
                {outcome}
            </p>
        </main>
    );
}
