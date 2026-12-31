<script lang="ts">
    // Volunteer assignments and NGO casework (tasks.md P54-T7). An invented community organisation. Applied, confirmed and
    // waiting are three states, each in words. Two applicants both see the last place on a shift; the organisation's
    // (simulated) server decides, so the first is confirmed and the second is told the place went first, put on the waiting
    // list with their position, and offered a real alternative with places left. Open-ended work has no shift. A verification
    // queue shows what the public would see before anything is published, without the contact's private details.
    // e2e/volunteering.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import { onMount } from "svelte";

    type Role = { id: string; title: string; when: string | null; places: number };
    // The server's truth. Each applicant's panel shows a copy taken when it loaded, which can be out of date.
    let server: Role[] = $state([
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
    ]);
    let waiting: Record<string, string[]> = $state({});
    type Outcome = {
        state: "applied" | "confirmed" | "waiting";
        words: string;
        alternative?: Role;
    };
    const outcomes: Record<string, Outcome> = $state({});
    const snapshot = (): Role[] => server.map((r) => ({ ...r }));
    const views: Record<string, Role[]> = $state({
        "Applicant A": snapshot(),
        "Applicant B": snapshot(),
    });
    let ready = $state(false);
    onMount(() => (ready = true));

    function apply(who: string, roleId: string) {
        const role = server.find((r) => r.id === roleId)!;
        if (role.when === null) {
            // Open-ended work: no shift and no place count to win; a coordinator replies.
            outcomes[who] = {
                state: "applied",
                words: `Applied for ${role.title}. A coordinator will contact you within a week; there is no shift to book.`,
            };
            return;
        }
        if (role.places > 0) {
            server = server.map((r) => (r.id === roleId ? { ...r, places: r.places - 1 } : r));
            outcomes[who] = {
                state: "confirmed",
                words: `Confirmed: ${role.title}, ${role.when}.`,
            };
            return;
        }
        const queue = [...(waiting[roleId] ?? []), who];
        waiting = { ...waiting, [roleId]: queue };
        const alternative = server.find(
            (r) => r.id !== roleId && r.title === role.title && r.places > 0,
        );
        outcomes[who] = {
            state: "waiting",
            words: `The last place on ${role.when} was taken just before you. You are on its waiting list, number ${queue.length}.`,
            alternative,
        };
    }

    function refresh(who: string) {
        views[who] = snapshot();
    }

    const STATE_WORDS = {
        applied: "Applied",
        confirmed: "Confirmed",
        waiting: "On the waiting list",
    } as const;

    // Listings sent in by partner groups, checked before they are published. The contact's phone is for the checker only.
    type Listing = {
        id: string;
        title: string;
        group: string;
        area: string;
        contact: string;
        phone: string;
        verified: boolean;
    };
    let listings: Listing[] = $state([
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
    let published: Listing[] = $state([]);
    function publish(id: string) {
        const l = listings.find((x) => x.id === id)!;
        listings = listings.filter((x) => x.id !== id);
        published = [...published, { ...l, verified: true }];
    }
</script>

<svelte:head>
    <title>Volunteering — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Volunteering</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>An invented community organisation. Two applicants use it at the same time.</p>

    {#each Object.keys(views) as who (who)}
        <section
            class="volunteer-panel"
            aria-labelledby={`${who}-heading`.replace(" ", "-")}
            data-who={who}
        >
            <h2 id={`${who}-heading`.replace(" ", "-")}>{who}</h2>
            <ul class="volunteer-roles">
                {#each views[who] as role (role.id)}
                    <li>
                        <strong>{role.title}</strong>,
                        {role.when ?? "open-ended, no shift"}{role.when
                            ? `: ${role.places === 1 ? "1 place left" : `${role.places} places left`}`
                            : ""}
                        <button
                            type="button"
                            class="button"
                            disabled={!ready || Boolean(outcomes[who])}
                            onclick={() => apply(who, role.id)}
                            >Apply<span class="screen-reader-span"
                                >: {role.title}, {role.when ?? "open-ended"}</span
                            ></button
                        >
                    </li>
                {/each}
            </ul>
            <button
                type="button"
                class="button"
                disabled={!ready}
                onclick={() => refresh(who)}>Refresh the list</button
            >
            <div
                class="volunteer-outcome"
                role="status"
                data-state={outcomes[who]?.state}
            >
                {#if outcomes[who]}
                    <p>
                        <strong>{STATE_WORDS[outcomes[who].state]}.</strong>
                        {outcomes[who].words}
                    </p>
                    {#if outcomes[who].alternative}
                        {@const alt = outcomes[who].alternative}
                        <p class="volunteer-alternative">
                            Places are still open on {alt.when}: {alt.places} left.
                        </p>
                    {/if}
                {/if}
            </div>
        </section>
    {/each}

    <h2>Listings waiting to be checked</h2>
    <p>
        Partner groups send in opportunities. A checker sees the contact's details; the public
        preview never does.
    </p>
    {#each listings as l (l.id)}
        <section
            class="volunteer-listing"
            aria-labelledby={`${l.id}-heading`}
        >
            <h3 id={`${l.id}-heading`}>{l.title}</h3>
            <p class="volunteer-checker">For the checker: {l.contact}, {l.phone}, {l.group}.</p>
            <h4>Public preview</h4>
            <div class="volunteer-public-preview">
                <p>
                    <strong>{l.title}</strong>, in {l.area}, with {l.group}. Apply through this
                    page; we pass your details on.
                </p>
            </div>
            <button
                type="button"
                class="button"
                disabled={!ready}
                onclick={() => publish(l.id)}>Checked: publish it</button
            >
        </section>
    {:else}
        <p>No listings are waiting.</p>
    {/each}
    {#if published.length}
        <h2>Published</h2>
        <ul class="volunteer-published">
            {#each published as l (l.id)}<li>
                    <strong>{l.title}</strong>, in {l.area}, with {l.group}.
                </li>{/each}
        </ul>
    {/if}
</main>
