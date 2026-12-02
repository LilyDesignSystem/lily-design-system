"use client";

// A resident report, its receipt and a right of reply (tasks.md P54-T4), ported from the SvelteKit reference. An invented
// council's streetlight report: a postal address or a written landmark (no map needed), an error summary, check your answers with
// a preview of what the public sees and what the council receives, and a receipt naming the office, the reference, the next
// contact and an assisted route, shown only once the (simulated) service accepts the report. The case's timeline shows a transfer
// and the resident saying the repair did not work, which reopens it. A failed confirmation email leaves the case open, and the
// public view never shows the resident's name or contact details. e2e/report-a-streetlight.spec.ts checks it.

import { useEffect, useState, type FormEvent } from "react";
import BackLink from "@lily/BackLink";
import AddressInput from "@lily/AddressInput";
import ErrorSummary from "@lily/ErrorSummary";
import SummaryList from "@lily/SummaryList";
import SummaryListItem from "@lily/SummaryListItem";
import TimelineList from "@lily/TimelineList";
import TimelineListItem from "@lily/TimelineListItem";

type Step = "report" | "check" | "case";
type CaseEvent = { at: string; words: string };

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

export default function ReportAStreetlightPage() {
    const [step, setStep] = useState<Step>("report");
    const [street, setStreet] = useState("");
    const [town, setTown] = useState("");
    const [landmark, setLandmark] = useState("");
    const [problem, setProblem] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Simulation of the service.
    const [serviceAccepts, setServiceAccepts] = useState(true);
    const [emailWorks, setEmailWorks] = useState(true);
    const [submitError, setSubmitError] = useState("");
    const [reference, setReference] = useState("");
    const [emailSent, setEmailSent] = useState<boolean | null>(null);
    const [caseOpen, setCaseOpen] = useState(true);
    const [audience, setAudience] = useState<"public" | "council">("public");
    const [timeline, setTimeline] = useState<CaseEvent[]>([]);
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);

    // The element to focus once the next render is on screen.
    const [focusTarget, setFocusTarget] = useState<{ id: string; n: number } | null>(null);
    const focus = (id: string) => setFocusTarget((was) => ({ id, n: (was?.n ?? 0) + 1 }));
    useEffect(() => {
        if (focusTarget) document.getElementById(focusTarget.id)?.focus();
    }, [focusTarget]);

    const location =
        [street.trim(), town.trim()].filter(Boolean).join(", ") || `Near: ${landmark.trim()}`;

    function check(event: FormEvent) {
        event.preventDefault();
        const e: Record<string, string> = {};
        if (!street.trim() && !landmark.trim())
            e.street = "Enter a street address, or describe a landmark near the light";
        if (!problem) e.problem = "Choose what is wrong with the light";
        if (email.trim() && !email.includes("@"))
            e.email = "Enter an email address in the correct format, like name@example.com";
        setErrors(e);
        if (Object.keys(e).length) return focus("report-error-summary");
        setStep("check");
        focus("step-heading");
    }

    function submit() {
        setSubmitError("");
        if (!serviceAccepts) {
            // Nothing was received, so there is no reference and no receipt.
            setSubmitError(
                "The council's service did not accept the report. Nothing has been sent. Try again, or call 0300 000 0000 (invented).",
            );
            return focus("submit-error");
        }
        setReference("SL-20481");
        setEmailSent(email.trim() ? emailWorks : null);
        setTimeline([{ at: "2026-12-01T09:12", words: "Reported by a resident" }]);
        setCaseOpen(true);
        setStep("case");
        focus("step-heading");
    }

    function transfer() {
        setTimeline((t) => [
            ...t,
            {
                at: "2026-12-02T08:30",
                words: "Transferred from the Highways office to the street lighting contractor (invented)",
            },
        ]);
    }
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
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Report a streetlight</h1>
            <p>An invented council service. Use made-up details.</p>

            <fieldset className="fieldset">
                <legend>Simulate the service</legend>
                <label>
                    <input
                        type="checkbox"
                        checked={serviceAccepts}
                        onChange={(e) => setServiceAccepts(e.currentTarget.checked)}
                    />{" "}
                    The service accepts reports
                </label>
                <label>
                    <input
                        type="checkbox"
                        checked={emailWorks}
                        onChange={(e) => setEmailWorks(e.currentTarget.checked)}
                    />{" "}
                    Confirmation emails are delivered
                </label>
            </fieldset>

            {step === "report" && (
                <>
                    <h2
                        id="step-heading"
                        tabIndex={-1}
                    >
                        Where is the light, and what is wrong?
                    </h2>
                    {Object.keys(errors).length > 0 && (
                        <ErrorSummary
                            title="There is a problem"
                            id="report-error-summary"
                        >
                            <ul>
                                {Object.entries(errors).map(([field, message]) => (
                                    <li key={field}>
                                        <a href={`#${field}`}>{message}</a>
                                    </li>
                                ))}
                            </ul>
                        </ErrorSummary>
                    )}
                    <form
                        noValidate
                        onSubmit={check}
                    >
                        <AddressInput label="Address near the light">
                            <p>
                                <label htmlFor="street">Street address</label>
                                {errors.street && (
                                    <span
                                        className="error-message"
                                        id="street-error"
                                    >
                                        {errors.street}
                                    </span>
                                )}
                                <input
                                    id="street"
                                    className="text-input"
                                    autoComplete="off"
                                    value={street}
                                    onChange={(e) => setStreet(e.currentTarget.value)}
                                    aria-invalid={errors.street ? "true" : undefined}
                                    aria-describedby={errors.street ? "street-error" : undefined}
                                />
                            </p>
                            <p>
                                <label htmlFor="town">Town</label>
                                <input
                                    id="town"
                                    className="text-input"
                                    autoComplete="off"
                                    value={town}
                                    onChange={(e) => setTown(e.currentTarget.value)}
                                />
                            </p>
                        </AddressInput>
                        <p>
                            <label htmlFor="landmark">Or describe a landmark near it</label>
                            <span
                                className="hint"
                                id="landmark-hint"
                            >
                                For example: the path behind the library, by the third bench
                            </span>
                            <input
                                id="landmark"
                                className="text-input"
                                aria-describedby="landmark-hint"
                                value={landmark}
                                onChange={(e) => setLandmark(e.currentTarget.value)}
                            />
                        </p>
                        <p>
                            <label htmlFor="problem">What is wrong</label>
                            {errors.problem && (
                                <span
                                    className="error-message"
                                    id="problem-error"
                                >
                                    {errors.problem}
                                </span>
                            )}
                            <select
                                id="problem"
                                className="select"
                                value={problem}
                                onChange={(e) => setProblem(e.currentTarget.value)}
                                aria-invalid={errors.problem ? "true" : undefined}
                                aria-describedby={errors.problem ? "problem-error" : undefined}
                            >
                                <option value="">Choose</option>
                                {Object.entries(PROBLEMS).map(([value, words]) => (
                                    <option
                                        key={value}
                                        value={value}
                                    >
                                        {words}
                                    </option>
                                ))}
                            </select>
                        </p>
                        <p>
                            <label htmlFor="name">Your name (only the council sees it)</label>
                            <input
                                id="name"
                                className="text-input"
                                autoComplete="name"
                                value={name}
                                onChange={(e) => setName(e.currentTarget.value)}
                            />
                        </p>
                        <p>
                            <label htmlFor="email">
                                Email for your receipt (only the council sees it)
                            </label>
                            {errors.email && (
                                <span
                                    className="error-message"
                                    id="email-error"
                                >
                                    {errors.email}
                                </span>
                            )}
                            <input
                                id="email"
                                type="email"
                                className="text-input"
                                autoComplete="email"
                                value={email}
                                onChange={(e) => setEmail(e.currentTarget.value)}
                                aria-invalid={errors.email ? "true" : undefined}
                                aria-describedby={errors.email ? "email-error" : undefined}
                            />
                        </p>
                        <button
                            type="submit"
                            className="button"
                            disabled={!ready}
                        >
                            Continue
                        </button>
                    </form>
                </>
            )}

            {step === "check" && (
                <>
                    <h2
                        id="step-heading"
                        tabIndex={-1}
                    >
                        Check your report
                    </h2>
                    <h3>What the public sees</h3>
                    <SummaryList
                        label="What the public sees"
                        className="report-public-preview"
                    >
                        <SummaryListItem term="Location">{location}</SummaryListItem>
                        <SummaryListItem term="Problem">{PROBLEMS[problem]}</SummaryListItem>
                    </SummaryList>
                    <h3>What the council receives</h3>
                    <SummaryList
                        label="What the council receives"
                        className="report-council-preview"
                    >
                        <SummaryListItem term="Location">{location}</SummaryListItem>
                        <SummaryListItem term="Problem">{PROBLEMS[problem]}</SummaryListItem>
                        <SummaryListItem term="Name">{name.trim() || "Not given"}</SummaryListItem>
                        <SummaryListItem term="Email">
                            {email.trim() || "Not given: no receipt by email"}
                        </SummaryListItem>
                    </SummaryList>
                    {submitError && (
                        <p
                            id="submit-error"
                            className="error-message"
                            tabIndex={-1}
                            role="alert"
                        >
                            {submitError}
                        </p>
                    )}
                    <p>
                        <button
                            type="button"
                            className="button"
                            onClick={() => {
                                setStep("report");
                                focus("step-heading");
                            }}
                        >
                            Change your report
                        </button>{" "}
                        <button
                            type="button"
                            className="button"
                            disabled={!ready}
                            onClick={submit}
                        >
                            Send the report
                        </button>
                    </p>
                </>
            )}

            {step === "case" && (
                <>
                    <h2
                        id="step-heading"
                        tabIndex={-1}
                    >
                        Report received
                    </h2>
                    <dl className="report-receipt">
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
                                Call 0300 000 0000, or ask at any library desk (invented), quoting
                                your reference.
                            </dd>
                        </div>
                        <div>
                            <dt>Email</dt>
                            <dd className="report-email">
                                {emailSent === null
                                    ? "No email given, so no email was sent. Keep your reference."
                                    : emailSent
                                      ? `A copy was sent to ${email.trim()}.`
                                      : "We could not send the email. Your report is still open; keep your reference."}
                            </dd>
                        </div>
                        <div>
                            <dt>Status</dt>
                            <dd className="report-status">
                                {caseOpen ? "Open" : "Marked repaired"}
                            </dd>
                        </div>
                    </dl>

                    <p>
                        <label htmlFor="audience">Show the case as seen by</label>
                        <select
                            id="audience"
                            className="select"
                            value={audience}
                            onChange={(e) =>
                                setAudience(e.currentTarget.value as "public" | "council")
                            }
                        >
                            <option value="public">the public</option>
                            <option value="council">the council</option>
                        </select>
                    </p>
                    <section
                        className="report-case"
                        aria-labelledby="case-heading"
                        data-audience={audience}
                    >
                        <h3 id="case-heading">Case {reference}</h3>
                        <p>
                            Location: {location}. Problem: {PROBLEMS[problem]}.
                        </p>
                        {audience === "council" && (
                            <p className="report-private">
                                Reported by {name.trim() || "a resident who gave no name"}
                                {email.trim() ? `, ${email.trim()}` : ""}
                            </p>
                        )}
                        <TimelineList label={`History of case ${reference}`}>
                            {timeline.map((e) => (
                                <TimelineListItem
                                    key={e.at}
                                    datetime={e.at}
                                    heading={stamp(e.at)}
                                >
                                    {e.words}
                                </TimelineListItem>
                            ))}
                        </TimelineList>
                    </section>

                    <fieldset className="fieldset">
                        <legend>What happens next (simulated)</legend>
                        <button
                            type="button"
                            className="button"
                            onClick={transfer}
                        >
                            The council transfers it
                        </button>{" "}
                        <button
                            type="button"
                            className="button"
                            onClick={repaired}
                        >
                            The contractor marks it repaired
                        </button>{" "}
                        {!caseOpen && (
                            <button
                                type="button"
                                className="button"
                                onClick={notFixed}
                            >
                                The light is still not working
                            </button>
                        )}
                    </fieldset>
                </>
            )}
        </main>
    );
}
