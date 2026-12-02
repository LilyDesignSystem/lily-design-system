"use client";

// Volunteer assignments and NGO casework (tasks.md P54-T7), ported from the SvelteKit reference. An invented community
// organisation. Applied, confirmed and waiting are three states, each in words. Two applicants both see the last place on a
// shift; the organisation's (simulated) server decides, so the first is confirmed and the second is told the place went first,
// put on the waiting list with their position, and offered a real alternative with places left. Open-ended work has no shift. A
// verification queue shows what the public would see before anything is published, without the contact's private details.
// e2e/volunteering.spec.ts checks it.

import { useEffect, useState } from "react";
import BackLink from "@lily/BackLink";

type Role = { id: string; title: string; when: string | null; places: number };
type Outcome = { state: "applied" | "confirmed" | "waiting"; words: string; alternative?: Role };
type Listing = {
    id: string;
    title: string;
    group: string;
    area: string;
    contact: string;
    phone: string;
    verified: boolean;
};

// The server's truth at the start. Each applicant's panel shows a copy taken when it loaded, which can be out of date.
const START: Role[] = [
    {
        id: "pack-6",
        title: "Food bank packing",
        when: "Saturday 6 December, 10:00 to 13:00",
        places: 1,
    },
    {
        id: "pack-13",
        title: "Food bank packing",
        when: "Saturday 13 December, 10:00 to 13:00",
        places: 4,
    },
    { id: "reading", title: "Reading buddy at the library", when: null, places: 3 },
];
const STATE_WORDS = {
    applied: "Applied",
    confirmed: "Confirmed",
    waiting: "On the waiting list",
} as const;
const APPLICANTS = ["Applicant A", "Applicant B"];

export default function VolunteeringPage() {
    const [server, setServer] = useState<Role[]>(START);
    const [waiting, setWaiting] = useState<Record<string, string[]>>({});
    const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});
    const [views, setViews] = useState<Record<string, Role[]>>(() =>
        Object.fromEntries(APPLICANTS.map((who) => [who, START.map((r) => ({ ...r }))])),
    );
    // Listings sent in by partner groups, checked before they are published. The contact's phone is for the checker only.
    const [listings, setListings] = useState<Listing[]>([
        {
            id: "L1",
            title: "Help at a winter coat swap",
            group: "Riverside Residents (invented)",
            area: "Riverside",
            contact: "Pat Example",
            phone: "07700 900123",
            verified: false,
        },
    ]);
    const [published, setPublished] = useState<Listing[]>([]);
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);

    const settle = (who: string, outcome: Outcome) =>
        setOutcomes((o) => ({ ...o, [who]: outcome }));

    function apply(who: string, roleId: string) {
        const role = server.find((r) => r.id === roleId)!;
        if (role.when === null) {
            // Open-ended work: no shift and no place count to win; a coordinator replies.
            return settle(who, {
                state: "applied",
                words: `Applied for ${role.title}. A coordinator will contact you within a week; there is no shift to book.`,
            });
        }
        if (role.places > 0) {
            setServer(server.map((r) => (r.id === roleId ? { ...r, places: r.places - 1 } : r)));
            return settle(who, {
                state: "confirmed",
                words: `Confirmed: ${role.title}, ${role.when}.`,
            });
        }
        const queue = [...(waiting[roleId] ?? []), who];
        setWaiting({ ...waiting, [roleId]: queue });
        const alternative = server.find(
            (r) => r.id !== roleId && r.title === role.title && r.places > 0,
        );
        settle(who, {
            state: "waiting",
            words: `The last place on ${role.when} was taken just before you. You are on its waiting list, number ${queue.length}.`,
            alternative,
        });
    }

    function publish(id: string) {
        const l = listings.find((x) => x.id === id)!;
        setListings(listings.filter((x) => x.id !== id));
        setPublished([...published, { ...l, verified: true }]);
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Volunteering</h1>
            <p>An invented community organisation. Two applicants use it at the same time.</p>

            {APPLICANTS.map((who) => {
                const id = `${who}-heading`.replace(" ", "-");
                const outcome = outcomes[who];
                return (
                    <section
                        key={who}
                        className="volunteer-panel"
                        aria-labelledby={id}
                        data-who={who}
                    >
                        <h2 id={id}>{who}</h2>
                        <ul className="volunteer-roles">
                            {views[who].map((role) => (
                                <li key={role.id}>
                                    <strong>{role.title}</strong>,{" "}
                                    {role.when ?? "open-ended, no shift"}
                                    {role.when
                                        ? `: ${role.places === 1 ? "1 place left" : `${role.places} places left`}`
                                        : ""}{" "}
                                    <button
                                        type="button"
                                        className="button"
                                        disabled={!ready || Boolean(outcome)}
                                        onClick={() => apply(who, role.id)}
                                    >
                                        Apply
                                        <span className="screen-reader-span">
                                            : {role.title}, {role.when ?? "open-ended"}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <button
                            type="button"
                            className="button"
                            disabled={!ready}
                            onClick={() =>
                                setViews((v) => ({ ...v, [who]: server.map((r) => ({ ...r })) }))
                            }
                        >
                            Refresh the list
                        </button>
                        <div
                            className="volunteer-outcome"
                            role="status"
                            data-state={outcome?.state}
                        >
                            {outcome && (
                                <>
                                    <p>
                                        <strong>{STATE_WORDS[outcome.state]}.</strong>{" "}
                                        {outcome.words}
                                    </p>
                                    {outcome.alternative && (
                                        <p className="volunteer-alternative">
                                            Places are still open on {outcome.alternative.when}:{" "}
                                            {outcome.alternative.places} left.
                                        </p>
                                    )}
                                </>
                            )}
                        </div>
                    </section>
                );
            })}

            <h2>Listings waiting to be checked</h2>
            <p>
                Partner groups send in opportunities. A checker sees the contact&apos;s details; the
                public preview never does.
            </p>
            {listings.length === 0 ? (
                <p>No listings are waiting.</p>
            ) : (
                listings.map((l) => (
                    <section
                        key={l.id}
                        className="volunteer-listing"
                        aria-labelledby={`${l.id}-heading`}
                    >
                        <h3 id={`${l.id}-heading`}>{l.title}</h3>
                        <p className="volunteer-checker">
                            For the checker: {l.contact}, {l.phone}, {l.group}.
                        </p>
                        <h4>Public preview</h4>
                        <div className="volunteer-public-preview">
                            <p>
                                <strong>{l.title}</strong>, in {l.area}, with {l.group}. Apply
                                through this page; we pass your details on.
                            </p>
                        </div>
                        <button
                            type="button"
                            className="button"
                            disabled={!ready}
                            onClick={() => publish(l.id)}
                        >
                            Checked: publish it
                        </button>
                    </section>
                ))
            )}
            {published.length > 0 && (
                <>
                    <h2>Published</h2>
                    <ul className="volunteer-published">
                        {published.map((l) => (
                            <li key={l.id}>
                                <strong>{l.title}</strong>, in {l.area}, with {l.group}.
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </main>
    );
}
