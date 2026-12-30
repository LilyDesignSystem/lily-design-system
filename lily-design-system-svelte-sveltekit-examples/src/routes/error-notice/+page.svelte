<script lang="ts">
    // An error notice (the ErrorNotice composition over ErrorSummary): nothing until there is an error, one message
    // or a list that links to the fields, and focus() after a failed submit. e2e/error-notice.spec.ts checks it.
    import { tick } from "svelte";
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import TextInput from "#lib/components/TextInput/TextInput.svelte";
    import ErrorNotice, { type ErrorNoticeItem } from "#lib/compositions/ErrorNotice.svelte";

    let reference = $state("");
    let errors = $state<ErrorNoticeItem[]>([]);
    let notice: { focus: () => void } | undefined = $state();

    async function send(event: SubmitEvent) {
        event.preventDefault();
        errors = reference.trim()
            ? []
            : [{ text: "Enter a booking reference", href: "#booking-reference" }];
        await tick();
        notice?.focus();
    }
</script>

<svelte:head>
    <title>An error notice — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>An error notice</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>Send the form empty to see the notice. Its link goes to the field.</p>
    <ErrorNotice
        bind:this={notice}
        title="There is a problem"
        {errors}
    />
    <form
        novalidate
        onsubmit={send}
    >
        <label for="booking-reference">Booking reference</label>
        <TextInput
            id="booking-reference"
            label="Booking reference"
            bind:value={reference}
        />
        <Button type="submit">Find booking</Button>
    </form>
</main>
