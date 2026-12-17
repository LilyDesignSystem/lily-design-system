<script lang="ts">
    // An app shell (tasks.md P96-T14, from the Roadmaps tracker's "Layouts for administration screens"): the AppShell
    // composition with a skip link, the app's Header, a labelled navigation landmark in a foldable column on a wide
    // screen or a drawer on a narrow one, main, a complementary Sidebar and the app's footer. Inside main, the
    // PageHeader and StickyFooter compositions (P96-T13).
    //
    // This page is the app, and supplies what the shell never decides:
    // - the desktop and tall-screen media queries;
    // - the navigation width and fold the person saved (localStorage here; a real app may keep them on the server);
    // - the measured header and footer sizes, which the shell turns into --lily-fixed-bar-block-start / -end.
    // The root layout leaves this route without its own skip link, pickers and footer, so the shell's skip link is the
    // first Tab stop. e2e/app-shell.spec.ts checks it.
    import { onMount } from "svelte";
    import { MediaQuery } from "svelte/reactivity";
    import Header from "#lib/components/Header/Header.svelte";
    import Footer from "#lib/components/Footer/Footer.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import Field from "#lib/components/Field/Field.svelte";
    import TextInput from "#lib/components/TextInput/TextInput.svelte";
    import TextAreaInput from "#lib/components/TextAreaInput/TextAreaInput.svelte";
    import AppShell from "#lib/compositions/AppShell.svelte";
    import PageHeader from "#lib/compositions/PageHeader.svelte";
    import StickyFooter from "#lib/compositions/StickyFooter.svelte";
    import { blockSize } from "#lib/compositions/block-size.ts";

    const WIDTH_KEY = "lily-example-app-shell-navigation-width";
    const FOLDED_KEY = "lily-example-app-shell-navigation-folded";
    const MIN_WIDTH = 208;
    const MAX_WIDTH = 400;
    const DEFAULT_WIDTH = 256;

    const desktop = new MediaQuery("(min-width: 64rem)");
    const tall = new MediaQuery("(min-height: 31.25rem)");

    let navigationWidth = $state(DEFAULT_WIDTH);
    let folded = $state(false);
    let headerSize = $state(0);
    let footerSize = $state(0);
    let saved = $state("");

    const clamp = (value: number) => Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.round(value)));

    // The saved preferences, read once in the browser; a value that cannot be read leaves the default.
    onMount(() => {
        try {
            const width = Number(localStorage.getItem(WIDTH_KEY));
            if (localStorage.getItem(WIDTH_KEY) !== null && Number.isFinite(width))
                navigationWidth = clamp(width);
            folded = localStorage.getItem(FOLDED_KEY) === "true";
        } catch {
            // Private browsing: the defaults apply for this visit.
        }
    });

    function keep(key: string, value: string) {
        try {
            localStorage.setItem(key, value);
        } catch {
            // Not kept, but still applied for this visit.
        }
    }

    function onsubmit(event: SubmitEvent) {
        event.preventDefault();
        saved = "Your changes to the roadmap were saved.";
    }
</script>

<svelte:head>
    <title>An app shell — Lily Design System</title>
</svelte:head>

<AppShell
    skipLabel="Skip to main content"
    navigationLabel="Roadmaps"
    menuLabel="Menu"
    foldLabel="Navigation panel"
    complementaryLabel="Layout preferences"
    desktop={desktop.current}
    pinned={tall.current}
    {navigationWidth}
    headerBlockSize={headerSize}
    footerBlockSize={footerSize}
    bind:folded={
        () => folded,
        (value) => {
            folded = value;
            keep(FOLDED_KEY, String(value));
        }
    }
>
    {#snippet header(menuButton)}
        <Header
            label="Roadmaps service"
            class="app-shell-bar"
            {@attach blockSize((size) => (headerSize = size))}
        >
            <div class="app-shell-header-bar">
                {@render menuButton()}
                <a href="/app-shell">Roadmaps</a>
                <span>Signed in as Alex Rivera</span>
            </div>
        </Header>
    {/snippet}

    {#snippet navigation()}
        <ul>
            <li><a href="#roadmap-details">Roadmap details</a></li>
            <li><a href="#roadmap-people">People</a></li>
            <li><a href="#roadmap-notes">Notes</a></li>
            <li><a href="/">All examples</a></li>
        </ul>
    {/snippet}

    {#snippet complementary()}
        <h2>Layout preferences</h2>
        <label for="navigation-width">Navigation width, in pixels</label>
        <input
            id="navigation-width"
            class="range-input"
            type="range"
            min={MIN_WIDTH}
            max={MAX_WIDTH}
            step="8"
            value={navigationWidth}
            oninput={(event) => (navigationWidth = clamp(Number(event.currentTarget.value)))}
            onchange={() => keep(WIDTH_KEY, String(navigationWidth))}
        />
        <p>The width and the fold are kept on this device.</p>
    {/snippet}

    {#snippet footer()}
        <Footer>
            <p>Roadmaps is an example service. <a href="/">All examples</a></p>
        </Footer>
    {/snippet}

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
        {/snippet}
    </PageHeader>

    <form {onsubmit}>
        <h2 id="roadmap-details">Roadmap details</h2>
        <Field label="Title">
            {#snippet children({ id, describedBy })}
                <TextInput
                    {id}
                    aria-describedby={describedBy}
                    value="Cardiac care"
                />
            {/snippet}
        </Field>
        <Field label="Summary">
            {#snippet children({ id, describedBy })}
                <TextAreaInput
                    {id}
                    aria-describedby={describedBy}
                    rows={3}
                />
            {/snippet}
        </Field>
        <h2 id="roadmap-people">People</h2>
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
        <h2 id="roadmap-notes">Notes</h2>
        <Field label="Notes for the team">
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
                <p>This roadmap is not published.</p>
            {/snippet}
            {#snippet actions()}
                <Button type="submit">Save changes</Button>
                <Button type="reset">Cancel</Button>
            {/snippet}
        </StickyFooter>
    </form>
    <p role="status">{saved}</p>
</AppShell>
