"use client";

// SBAR handover rehearsal (spec/healthcare-ui item 9, P27-T9; the audit of 2026-11-25, finding 3), ported from the SvelteKit
// reference. It sends nothing, and says so. The fields have no name and are disabled until this script runs, so the first HTML
// cannot submit a narrative or put one in the URL. A draft belongs to its patient and is never cleared by rehearsing.
// e2e/handover.spec.ts checks it.

import { useEffect, useState, type FormEvent } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import HorizontalScroller from "@lily/HorizontalScroller";

const parts = [
    { id: "situation", label: "Situation", description: "What is happening now" },
    { id: "background", label: "Background", description: "What led to it" },
    { id: "assessment", label: "Assessment", description: "What you think the problem is" },
    {
        id: "recommendation",
        label: "Recommendation",
        description: "What you need, and by when",
    },
];
// Invented people: no record is anywhere in this repository.
const patients = ["Example, Alex (born 3 Feb 1949)", "Example, Alexis (born 3 Feb 1979)"];
const states = [
    {
        state: "Not sent",
        words: "Not sent. Draft kept on this device.",
        draft: "Kept, editable",
    },
    {
        state: "Pending",
        words: "Sending to Ward 4B night team. Not delivered yet.",
        draft: "Kept, locked while sending",
    },
    {
        state: "Delivery confirmed",
        words: "Delivered to Ward 4B night team at 19:42. Not yet read.",
        draft: "Kept as the sent copy",
    },
    {
        state: "Failed",
        words: "Not delivered to Ward 4B night team. Try again, or telephone.",
        draft: "Kept, editable, with a retry",
    },
    {
        state: "Outcome unknown",
        words: "We do not know if Ward 4B night team has this. Telephone to check.",
        draft: "Kept; a retry says it may arrive twice",
    },
    {
        state: "Accepted",
        words: "Accepted by S. Okoro, Ward 4B, at 19:50.",
        draft: "Kept as the sent copy",
    },
];

export default function HandoverPage() {
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);
    const [patient, setPatient] = useState(0);
    const [drafts, setDrafts] = useState(() =>
        patients.map(
            () => Object.fromEntries(parts.map((p) => [p.id, ""])) as Record<string, string>,
        ),
    );
    const [message, setMessage] = useState("");

    function onSubmit(event: FormEvent) {
        event.preventDefault();
        setMessage(
            `Rehearsal only. Nothing was sent, and the text is still here, under ${patients[patient]}.`,
        );
    }

    function setPart(id: string, value: string) {
        setDrafts((all) => all.map((d, i) => (i === patient ? { ...d, [id]: value } : d)));
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Handover rehearsal</h1>

            <p>
                <strong>This page is a local rehearsal. It sends nothing to anyone.</strong> Use
                invented text, never a real person&apos;s details. It shows a handover in the SBAR
                shape; every part is required.
            </p>
            <noscript>
                <p>The rehearsal form needs JavaScript. Without it, it stays switched off.</p>
            </noscript>

            <form
                method="post"
                aria-label="SBAR handover rehearsal"
                onSubmit={onSubmit}
            >
                <fieldset
                    className="fieldset"
                    disabled={!ready}
                >
                    <legend>Rehearse a handover</legend>
                    <p>
                        <label htmlFor="sbar-patient">Patient</label>
                        <select
                            id="sbar-patient"
                            className="select"
                            value={patient}
                            onChange={(e) => {
                                setPatient(Number(e.currentTarget.value));
                                setMessage("");
                            }}
                        >
                            {patients.map((name, i) => (
                                <option
                                    key={name}
                                    value={i}
                                >
                                    {name}
                                </option>
                            ))}
                        </select>
                    </p>
                    {/* A closed select can clip a long name; this line wraps, so who it is for is always whole. */}
                    <p className="handover-patient">This handover is for: {patients[patient]}</p>
                    <p>Destination in this rehearsal: Ward 4B night team (invented)</p>
                    {parts.map((part) => (
                        <p key={part.id}>
                            <label htmlFor={`sbar-${part.id}`}>{part.label}</label>
                            <span id={`sbar-${part.id}-hint`}>{part.description}</span>
                            <textarea
                                id={`sbar-${part.id}`}
                                aria-describedby={`sbar-${part.id}-hint`}
                                className="text-area-input"
                                rows={3}
                                required
                                autoComplete="off"
                                value={drafts[patient][part.id]}
                                onChange={(e) => setPart(part.id, e.currentTarget.value)}
                            />
                        </p>
                    ))}
                    <Button type="submit">Rehearse handover</Button>
                </fieldset>
            </form>

            <p
                className="handover-rehearsed"
                role="status"
            >
                {message}
            </p>

            <h2>What a service that delivers must say</h2>
            <p>
                Write the destination into every message, keep the draft until delivery is
                confirmed, and use &quot;delivered&quot; or &quot;accepted&quot; only for the event
                your service received. None of these states happens on this page.
            </p>
            <HorizontalScroller label="Delivery states, with example words">
                <table>
                    <caption>Delivery states, with example words</caption>
                    <thead>
                        <tr>
                            <th scope="col">State</th>
                            <th scope="col">Example words</th>
                            <th scope="col">Draft</th>
                        </tr>
                    </thead>
                    <tbody>
                        {states.map((row) => (
                            <tr key={row.state}>
                                <th scope="row">{row.state}</th>
                                <td>{row.words}</td>
                                <td>{row.draft}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </HorizontalScroller>
        </main>
    );
}
