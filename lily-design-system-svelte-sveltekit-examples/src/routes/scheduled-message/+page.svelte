<script lang="ts">
    // Send a message later (tasks.md P82-T7), the recipe recipes/chat-composer/scheduled-message.html made live.
    // Scripted content only: nothing is sent. The time and its zone are in the composer's slot; the zone starts unchosen,
    // because the person's own zone is never assumed. Once both are set a line names the send time and the zone;
    // scheduling without them says what is missing. e2e/scheduled-message.spec.ts checks it by keyboard, with axe.
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import ChatComposer from "#lib/components/ChatComposer/ChatComposer.svelte";
    import DateTimeLocalInput from "#lib/components/DateTimeLocalInput/DateTimeLocalInput.svelte";
    import Select from "#lib/components/Select/Select.svelte";

    const ZONES = [
        { id: "Europe/London", name: "London" },
        { id: "Africa/Lagos", name: "Lagos" },
        { id: "Asia/Kolkata", name: "Kolkata" },
        { id: "Asia/Tokyo", name: "Tokyo" },
        { id: "America/Sao_Paulo", name: "São Paulo" },
    ];

    let message = $state("");
    let at = $state("");
    let zone = $state("");
    let said = $state("");
    let scheduled = $state<string[]>([]);

    // The send time in words, in the chosen zone's own terms: the wall-clock time typed, with the zone named.
    const when = $derived.by(() => {
        if (!at || !zone) return "";
        const [d, t] = at.split("T");
        const [y, m, day] = d.split("-").map(Number);
        const date = new Intl.DateTimeFormat("en-GB", {
            dateStyle: "long",
            timeZone: "UTC",
        }).format(new Date(Date.UTC(y, m - 1, day)));
        const place = ZONES.find((z) => z.id === zone)?.name ?? zone;
        return `${date} at ${t}, ${place} time (${zone})`;
    });

    function schedule(text: string) {
        if (!at) {
            said = "Choose when to send this message.";
            return;
        }
        if (!zone) {
            said = "Choose a time zone to schedule this message.";
            return;
        }
        scheduled = [...scheduled, `“${text}” on ${when}`];
        said = `Scheduled for ${when}.`;
        message = "";
    }
</script>

<svelte:head>
    <title>Send a message later — Lily SvelteKit examples</title>
</svelte:head>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <h1>Send a message later</h1>
    <p>Nothing is sent: the schedule below is kept only on this page.</p>

    <ChatComposer
        label="Message"
        sendLabel="Schedule"
        stopLabel="Stop"
        bind:value={message}
        onSend={schedule}
    >
        <DateTimeLocalInput
            label="Send at"
            bind:value={at}
        />
        <Select
            label="Time zone"
            bind:value={zone}
        >
            <option value="">Choose a time zone</option>
            {#each ZONES as z (z.id)}<option value={z.id}>{z.name} ({z.id})</option>{/each}
        </Select>
        {#if when}<p class="scheduled-message-when">Sends on {when}.</p>{/if}
    </ChatComposer>
    <p
        role="status"
        class="scheduled-message-status"
    >
        {said}
    </p>
    {#if scheduled.length}
        <h2>Scheduled</h2>
        <ul>
            {#each scheduled as item (item)}<li>{item}</li>{/each}
        </ul>
    {/if}
</main>
