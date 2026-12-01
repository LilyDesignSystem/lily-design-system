<script lang="ts">
    // A community visit through interrupted synchronization (tasks.md P53-T3). A nurse records visits on a device that may be
    // offline. Each visit is confirmed only by a receipt from the (simulated) server that names that visit's own id: a lost
    // acknowledgment, going offline and retrying leave it unconfirmed, and a receipt that arrives late, after the next visit
    // has started, completes only the visit it names. A retry resends the same id, so the server keeps one copy. A clinic's
    // later correction is shown beside what was recorded on the visit, read-only, with who wrote what. All of it is invented.
    // e2e/community-visits.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import HorizontalScroller from "#lib/components/HorizontalScroller/HorizontalScroller.svelte";
    import RecordProvenanceView from "#lib/components/RecordProvenanceView/RecordProvenanceView.svelte";
    import { onMount } from "svelte";

    type Status = "saved" | "sent" | "offline" | "confirmed";
    type Visit = {
        id: string;
        patient: string;
        observed: string;
        recorded: string;
        status: Status;
        confirmedAt?: string;
    };
    type Receipt = { visitId: string; at: string };

    let visits: Visit[] = $state([
        {
            id: "visit-1",
            patient: "EXAMPLE, Alexandra",
            observed: "2026-12-01T09:30",
            recorded: "2026-12-01T09:42",
            status: "saved",
        },
        {
            id: "visit-2",
            patient: "JONES, Mary",
            observed: "2026-12-01T11:00",
            recorded: "2026-12-01T11:08",
            status: "saved",
        },
    ]);
    let online = $state(true);
    let mode: "confirm" | "lose" | "hold" = $state("confirm");
    // The server's side: one copy per visit id, however often it is sent, and receipts it has not sent back yet.
    let serverCopies: string[] = $state([]);
    let held: Receipt[] = $state([]);
    let minute = 0;
    let status = $state("");
    let ready = $state(false);
    onMount(() => (ready = true));

    const serverTime = () => `10:${String(++minute).padStart(2, "0")}`;
    const time = (iso: string) => iso.slice(11, 16);
    const visitName = (v: Visit) => `Visit ${v.id.split("-")[1]}, ${v.patient}`;

    const SYNC_WORDS: Record<
        Exclude<Status, "confirmed">,
        { sync: "pending" | "failed"; words: string }
    > = {
        saved: { sync: "pending", words: "Saved on this device, not sent" },
        sent: { sync: "pending", words: "Sent, no confirmation yet" },
        offline: { sync: "failed", words: "Not sent: no connection" },
    };

    function setStatus(id: string, next: Status, confirmedAt?: string) {
        visits = visits.map((v) => (v.id === id ? { ...v, status: next, confirmedAt } : v));
    }

    function send(v: Visit) {
        if (!online) {
            setStatus(v.id, "offline");
            status = `${visitName(v)}: not sent, no connection`;
            return;
        }
        if (!serverCopies.includes(v.id)) serverCopies = [...serverCopies, v.id];
        setStatus(v.id, "sent");
        const receipt = { visitId: v.id, at: serverTime() };
        if (mode === "confirm") receive(receipt);
        else if (mode === "hold") held = [...held, receipt];
        else status = `${visitName(v)}: sent, no confirmation yet`; // the acknowledgment is lost on the way back
    }

    // A receipt completes the visit it names and nothing else; a receipt for a confirmed or unknown visit changes nothing.
    function receive(r: Receipt) {
        const v = visits.find((x) => x.id === r.visitId);
        if (!v || v.status === "confirmed") return;
        setStatus(v.id, "confirmed", r.at);
        status = `${visitName(v)} confirmed by the server at ${r.at}`;
    }

    function deliverHeld() {
        const due = held;
        held = [];
        for (const r of due) receive(r);
    }
</script>

<svelte:head>
    <title>Community visits — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Community visits</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <p>
        An invented day of home visits recorded on a device that can lose its connection. A visit is
        complete only when the server confirms that visit.
    </p>

    <h2>Simulate the connection</h2>
    <fieldset class="fieldset">
        <legend>Connection and server</legend>
        <p>
            <label
                ><input
                    type="checkbox"
                    bind:checked={online}
                /> Online</label
            >
        </p>
        <p>
            <label for="server-mode">When a visit arrives, the server</label>
            <select
                id="server-mode"
                class="select"
                bind:value={mode}
            >
                <option value="confirm">confirms it at once</option>
                <option value="lose">receives it, but its confirmation is lost</option>
                <option value="hold">confirms it later</option>
            </select>
        </p>
        <p>
            <button
                type="button"
                class="button"
                disabled={!ready || held.length === 0}
                onclick={deliverHeld}>Deliver late confirmations ({held.length})</button
            >
        </p>
        <p class="community-visits-server">Copies held by the server: {serverCopies.length}</p>
    </fieldset>

    <h2>Today's visits</h2>
    <p class="community-visits-scope">
        Nurse K Example's round (invented), 1 December 2026, on this device only.
    </p>
    <ol class="community-visits-list">
        {#each visits as v (v.id)}
            <li
                class="community-visit"
                data-visit={v.id}
                data-status={v.status}
                aria-labelledby={`${v.id}-name`}
            >
                <h3 id={`${v.id}-name`}>{visitName(v)}</h3>
                {#if v.status === "confirmed"}
                    <RecordProvenanceView
                        authorLabel="Nurse K Example (invented)"
                        observed={v.observed}
                        observedLabel={`Seen at ${time(v.observed)}`}
                        recorded={v.recorded}
                        recordedLabel={`Recorded at ${time(v.recorded)}`}
                    />
                    <p class="community-visit-confirmed">
                        Confirmed by the server at {v.confirmedAt}
                    </p>
                {:else}
                    <RecordProvenanceView
                        sync={SYNC_WORDS[v.status].sync}
                        syncLabel={SYNC_WORDS[v.status].words}
                        authorLabel="Nurse K Example (invented)"
                        observed={v.observed}
                        observedLabel={`Seen at ${time(v.observed)}`}
                        recorded={v.recorded}
                        recordedLabel={`Recorded at ${time(v.recorded)}`}
                    />
                    <p class="community-visit-confirmed">Not confirmed by the server</p>
                    <button
                        type="button"
                        class="button"
                        disabled={!ready}
                        onclick={() => send(v)}
                        >{v.status === "saved" ? "Send" : "Send again"}<span
                            class="screen-reader-span">: {visitName(v)}</span
                        ></button
                    >
                {/if}
            </li>
        {/each}
    </ol>
    <p
        class="community-visits-status"
        role="status"
    >
        {status}
    </p>

    <h2>A clinic correction to visit 1</h2>
    <p>
        The clinic changed a value after the visit. Both are kept; neither replaces the other here.
    </p>
    <HorizontalScroller label="Visit and clinic values, scrolls sideways">
        <table class="community-visits-comparison">
            <caption>Blood pressure for visit 1, EXAMPLE, Alexandra</caption>
            <thead>
                <tr
                    ><th scope="col">Written by</th><th scope="col">When</th><th scope="col"
                        >Blood pressure</th
                    ></tr
                >
            </thead>
            <tbody>
                <tr>
                    <th scope="row">Nurse K Example, on the visit</th>
                    <td><time datetime="2026-12-01T09:30">1 Dec 2026, 09:30</time></td>
                    <td>148/92 mmHg</td>
                </tr>
                <tr>
                    <th scope="row">Dr A Example, clinic correction</th>
                    <td><time datetime="2026-12-01T14:15">1 Dec 2026, 14:15</time></td>
                    <td>138/88 mmHg (repeated in clinic)</td>
                </tr>
            </tbody>
        </table>
    </HorizontalScroller>
</main>
