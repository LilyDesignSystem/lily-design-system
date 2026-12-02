import type { JSX } from "@solidjs/web";
import { For, Show, createSignal } from "solid-js";
import { BackLink } from "@lilydesignsystem/solid-headless";

// Volunteer assignments and NGO casework (tasks.md P54-T7), ported from the SvelteKit reference as in the React app. An invented
// community organisation. Applied, confirmed and waiting are three states, each in words. Two applicants both see the last place on
// a shift; the organisation's (simulated) server decides, so the first is confirmed and the second is told the place went first,
// put on the waiting list with their position, and offered a real alternative with places left. Open-ended work has no shift. A
// verification queue shows what the public would see before anything is published, without the contact's private details.
// e2e/volunteering.spec.ts checks it.

type Role = { id: string; title: string; when: string | null; places: number };
type Outcome = { state: "applied" | "confirmed" | "waiting"; words: string; alternative?: Role };
type Listing = {
    id: string;
    title: string;
    group: string;
    area: string;
    contact: string;
    phone: string;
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

export default function Volunteering(): JSX.Element {
    let server: Role[] = START.map((r) => ({ ...r }));
    let waiting: Record<string, string[]> = {};
    const [outcomes, setOutcomes] = createSignal<Record<string, Outcome>>({});
    const [views, setViews] = createSignal<Record<string, Role[]>>(
        Object.fromEntries(APPLICANTS.map((who) => [who, START.map((r) => ({ ...r }))])),
    );
    // Listings sent in by partner groups, checked before they are published. The contact's phone is for the checker only.
    const [listings, setListings] = createSignal<Listing[]>([
        {
            id: "L1",
            title: "Help at a winter coat swap",
            group: "Riverside Residents (invented)",
            area: "Riverside",
            contact: "Pat Example",
            phone: "07700 900123",
        },
    ]);
    const [published, setPublished] = createSignal<Listing[]>([]);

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
        // The server decides, whatever the applicant's copy of the list says.
        if (role.places > 0) {
            server = server.map((r) => (r.id === roleId ? { ...r, places: r.places - 1 } : r));
            return settle(who, {
                state: "confirmed",
                words: `Confirmed: ${role.title}, ${role.when}.`,
            });
        }
        const queue = [...(waiting[roleId] ?? []), who];
        waiting = { ...waiting, [roleId]: queue };
        settle(who, {
            state: "waiting",
            words: `The last place on ${role.when} was taken just before you. You are on its waiting list, number ${queue.length}.`,
            alternative: server.find(
                (r) => r.id !== roleId && r.title === role.title && r.places > 0,
            ),
        });
    }

    function publish(id: string) {
        const l = listings().find((x) => x.id === id)!;
        setListings((list) => list.filter((x) => x.id !== id));
        setPublished((list) => [...list, l]);
    }

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Volunteering</h1>
            <p>An invented community organisation. Two applicants use it at the same time.</p>

            <For each={APPLICANTS}>
                {(who) => {
                    const id = `${who}-heading`.replace(" ", "-");
                    const outcome = () => outcomes()[who];
                    return (
                        <section
                            class="volunteer-panel"
                            aria-labelledby={id}
                            data-who={who}
                        >
                            <h2 id={id}>{who}</h2>
                            <ul class="volunteer-roles">
                                <For each={views()[who]}>
                                    {(role) => (
                                        <li>
                                            <strong>{role.title}</strong>,{" "}
                                            {role.when ?? "open-ended, no shift"}
                                            {role.when
                                                ? `: ${role.places === 1 ? "1 place left" : `${role.places} places left`}`
                                                : ""}{" "}
                                            <button
                                                type="button"
                                                class="button"
                                                disabled={Boolean(outcome())}
                                                onClick={() => apply(who, role.id)}
                                            >
                                                Apply
                                                <span class="screen-reader-span">
                                                    : {role.title}, {role.when ?? "open-ended"}
                                                </span>
                                            </button>
                                        </li>
                                    )}
                                </For>
                            </ul>
                            <button
                                type="button"
                                class="button"
                                onClick={() =>
                                    setViews((v) => ({
                                        ...v,
                                        [who]: server.map((r) => ({ ...r })),
                                    }))
                                }
                            >
                                Refresh the list
                            </button>
                            <div
                                class="volunteer-outcome"
                                role="status"
                                data-state={outcome()?.state}
                            >
                                <Show when={outcome()}>
                                    {(o) => (
                                        <>
                                            <p>
                                                <strong>{STATE_WORDS[o().state]}.</strong>{" "}
                                                {o().words}
                                            </p>
                                            <Show when={o().alternative}>
                                                {(alt) => (
                                                    <p class="volunteer-alternative">
                                                        Places are still open on {alt().when}:{" "}
                                                        {alt().places} left.
                                                    </p>
                                                )}
                                            </Show>
                                        </>
                                    )}
                                </Show>
                            </div>
                        </section>
                    );
                }}
            </For>

            <h2>Listings waiting to be checked</h2>
            <p>
                Partner groups send in opportunities. A checker sees the contact's details; the
                public preview never does.
            </p>
            <Show
                when={listings().length > 0}
                fallback={<p>No listings are waiting.</p>}
            >
                <For each={listings()}>
                    {(l) => (
                        <section
                            class="volunteer-listing"
                            aria-labelledby={`${l.id}-heading`}
                        >
                            <h3 id={`${l.id}-heading`}>{l.title}</h3>
                            <p class="volunteer-checker">
                                For the checker: {l.contact}, {l.phone}, {l.group}.
                            </p>
                            <h4>Public preview</h4>
                            <div class="volunteer-public-preview">
                                <p>
                                    <strong>{l.title}</strong>, in {l.area}, with {l.group}. Apply
                                    through this page; we pass your details on.
                                </p>
                            </div>
                            <button
                                type="button"
                                class="button"
                                onClick={() => publish(l.id)}
                            >
                                Checked: publish it
                            </button>
                        </section>
                    )}
                </For>
            </Show>
            <Show when={published().length > 0}>
                <h2>Published</h2>
                <ul class="volunteer-published">
                    <For each={published()}>
                        {(l) => (
                            <li>
                                <strong>{l.title}</strong>, in {l.area}, with {l.group}.
                            </li>
                        )}
                    </For>
                </ul>
            </Show>
        </main>
    );
}
