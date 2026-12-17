<script lang="ts">
    // A page header and a sticky footer (tasks.md P96-T13, from the Roadmaps tracker's "Layouts for administration
    // screens"): the PageHeader composition (Header with a native heading, a summary, a primary action, secondary
    // actions and a notice) and the StickyFooter composition (Footer with notices and the form's actions).
    //
    // This page is the app: it decides when the footer is pinned (a screen at least 31.25rem tall, so a short screen
    // gets the footer back in the flow), and it takes the footer's measured size and sets --lily-fixed-bar-block-end
    // on the root, which the themes turn into scroll-padding, so the last field is never hidden behind the footer
    // (WCAG 2.2 SC 2.4.11). The buttons above the form add and clear notices and hide the actions, to show the footer
    // scrolling its notices and collapsing when empty. e2e/page-header-and-sticky-footer.spec.ts checks it.
    import { MediaQuery } from "svelte/reactivity";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import Field from "#lib/components/Field/Field.svelte";
    import TextInput from "#lib/components/TextInput/TextInput.svelte";
    import TextAreaInput from "#lib/components/TextAreaInput/TextAreaInput.svelte";
    import CheckboxInput from "#lib/components/CheckboxInput/CheckboxInput.svelte";
    import PageHeader from "#lib/compositions/PageHeader.svelte";
    import StickyFooter from "#lib/compositions/StickyFooter.svelte";

    const tall = new MediaQuery("(min-height: 31.25rem)");

    let footerNotices = $state<string[]>([
        "This roadmap is not published. People outside your team cannot see it.",
    ]);
    let showActions = $state(true);
    let footerSize = $state(0);
    let saved = $state("");

    // The app owns the root custom property: the footer only reports its size.
    $effect(() => {
        const root = document.documentElement.style;
        root.setProperty("--lily-fixed-bar-block-end", `${footerSize}px`);
        return () => root.removeProperty("--lily-fixed-bar-block-end");
    });

    function addNotice() {
        footerNotices = [
            ...footerNotices,
            `Notice ${footerNotices.length + 1}: two items on this roadmap have no owner yet, so they will not appear in the weekly summary.`,
        ];
    }

    function onsubmit(event: SubmitEvent) {
        event.preventDefault();
        saved = "Your changes to the roadmap were saved.";
    }
</script>

<svelte:head>
    <title>A page header and a sticky footer — Lily Design System</title>
</svelte:head>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <PageHeader>
        {#snippet heading()}
            <h1>Edit the cardiac care roadmap</h1>
        {/snippet}
        {#snippet summary()}
            <p>Owned by the cardiac network team. Last changed on 14 December 2026.</p>
        {/snippet}
        {#snippet primary()}
            <Button type="button">Publish</Button>
        {/snippet}
        {#snippet secondary()}
            <Button type="button">Preview</Button>
            <Button type="button">Share</Button>
            <Button type="button">Archive</Button>
        {/snippet}
        {#snippet notices()}
            <p>Draft: changes are seen only by your team until you publish.</p>
        {/snippet}
    </PageHeader>

    <fieldset class="fieldset">
        <legend>Try the footer</legend>
        <Button
            type="button"
            onclick={addNotice}>Add a notice</Button
        >
        <Button
            type="button"
            onclick={() => (footerNotices = [])}>Clear the notices</Button
        >
        <label>
            <CheckboxInput bind:checked={showActions} />
            Show the save actions
        </label>
    </fieldset>

    <form {onsubmit}>
        <Field label="Title">
            {#snippet children({ id, describedBy })}
                <TextInput
                    {id}
                    aria-describedby={describedBy}
                    value="Cardiac care"
                />
            {/snippet}
        </Field>
        <Field
            label="Summary"
            description="One or two sentences for the roadmap's card."
        >
            {#snippet children({ id, describedBy })}
                <TextAreaInput
                    {id}
                    aria-describedby={describedBy}
                    rows={3}
                />
            {/snippet}
        </Field>
        <Field label="Start">
            {#snippet children({ id, describedBy })}
                <TextInput
                    {id}
                    type="date"
                    aria-describedby={describedBy}
                />
            {/snippet}
        </Field>
        <Field label="End">
            {#snippet children({ id, describedBy })}
                <TextInput
                    {id}
                    type="date"
                    aria-describedby={describedBy}
                />
            {/snippet}
        </Field>
        <Field label="Owner">
            {#snippet children({ id, describedBy })}
                <TextInput
                    {id}
                    aria-describedby={describedBy}
                />
            {/snippet}
        </Field>
        <Field label="Contact email">
            {#snippet children({ id, describedBy })}
                <TextInput
                    {id}
                    type="email"
                    autocomplete="email"
                    aria-describedby={describedBy}
                />
            {/snippet}
        </Field>
        <Field label="Budget code">
            {#snippet children({ id, describedBy })}
                <TextInput
                    {id}
                    aria-describedby={describedBy}
                />
            {/snippet}
        </Field>
        <Field
            label="Notes for the team"
            class="last-field"
        >
            {#snippet children({ id, describedBy })}
                <TextAreaInput
                    {id}
                    aria-describedby={describedBy}
                    rows={4}
                />
            {/snippet}
        </Field>

        <StickyFooter
            pinned={tall.current}
            noticesLabel="Notices"
            onmeasure={(size) => (footerSize = size)}
        >
            {#snippet notices()}
                {#each footerNotices as notice, index (index)}
                    <p class="footer-notice">{notice}</p>
                {/each}
            {/snippet}
            {#snippet actions()}
                {#if showActions}
                    <Button type="submit">Save changes</Button>
                    <Button type="reset">Cancel</Button>
                {/if}
            {/snippet}
        </StickyFooter>
    </form>
    <p role="status">{saved}</p>
</main>
