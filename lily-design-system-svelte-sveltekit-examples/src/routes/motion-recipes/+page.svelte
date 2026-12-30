<script lang="ts">
    // Motion recipes (docs/patterns/motion, tasks.md P32-T3): five ways to animate Lily markup in the consumer's CSS, each
    // still under prefers-reduced-motion and each keeping a named WCAG criterion. e2e/motion-recipes.spec.ts checks them with
    // reduced motion emulated.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Dialog from "#lib/components/Dialog/Dialog.svelte";
    import Popover from "#lib/components/Popover/Popover.svelte";

    const clinics = [
        "North Clinic",
        "South Clinic",
        "East Clinic",
        "West Clinic",
        "Central Clinic",
    ];

    let paused = $state(false);

    let waiting = $state(12);
    let valueEl: HTMLElement | undefined = $state(undefined);
    function addPatient() {
        waiting += 1;
        if (!valueEl) return;
        valueEl.removeAttribute("data-changed");
        void valueEl.offsetWidth; // restart the arrival animation
        valueEl.setAttribute("data-changed", "");
    }

    let moved = $state(false);

    let cssDialog = $state(false);

    let demoTheme = $state("light");
    function applyTheme(apply: () => void) {
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const start = (document as Document & { startViewTransition?: (cb: () => void) => unknown })
            .startViewTransition;
        if (start && !reduce) start.call(document, apply);
        else apply();
    }
    function switchTheme() {
        applyTheme(() => (demoTheme = demoTheme === "light" ? "dark" : "light"));
    }
</script>

<svelte:head>
    <title>Motion recipes — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Motion recipes</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>
        Lily components never move on their own. These seven recipes animate them in this page's
        CSS, only when the browser does not ask for reduced motion, and say the same thing when they
        are still.
    </p>

    <h2>Marquee</h2>
    <section
        class="motion-marquee"
        aria-label="Our partner clinics"
        data-paused={paused ? "" : undefined}
    >
        <button
            type="button"
            class="button motion-marquee-pause"
            aria-pressed={paused}
            onclick={() => (paused = !paused)}
        >
            Pause the clinic list
        </button>
        <div class="motion-marquee-viewport">
            <div class="motion-marquee-track">
                <ul class="motion-marquee-list">
                    {#each clinics as clinic (clinic)}<li>{clinic}</li>{/each}
                </ul>
                <ul
                    class="motion-marquee-list"
                    aria-hidden="true"
                    inert
                >
                    {#each clinics as clinic (clinic)}<li>{clinic}</li>{/each}
                </ul>
            </div>
        </div>
    </section>

    <h2>A number that changes</h2>
    <div class="statistic motion-statistic">
        <span class="statistic-label">Patients waiting</span>
        <span
            class="statistic-value"
            aria-live="polite"
            bind:this={valueEl}>{waiting}</span
        >
    </div>
    <button
        type="button"
        class="button"
        onclick={addPatient}>Add a patient</button
    >

    <h2>Ease in on scroll</h2>
    <div class="motion-fade-in card">
        <p>
            This card rises into place as it scrolls into view, but it is never hidden or faded
            first.
        </p>
        <a href="#top-of-recipes">A link inside it</a>
    </div>

    <h2>Open and close with CSS alone</h2>
    <button
        type="button"
        class="button"
        onclick={() => (cssDialog = true)}>Open the dialog</button
    >
    <Dialog
        label="Opening hours"
        class="motion-discrete"
        bind:open={cssDialog}
    >
        <p>The clinic is open from 8am to 6pm on weekdays.</p>
        <button
            type="button"
            class="button"
            onclick={() => (cssDialog = false)}>Close</button
        >
    </Dialog>
    <button
        type="button"
        class="button"
        popovertarget="motion-popover">About parking</button
    >
    <Popover
        label="Parking"
        id="motion-popover"
        class="motion-discrete"
    >
        <p>Parking is free for the first hour.</p>
    </Popover>

    <h2>Theme change transition</h2>
    <div
        class="motion-theme-box"
        data-demo-theme={demoTheme}
    >
        <p>This panel is in the {demoTheme} theme.</p>
    </div>
    <button
        type="button"
        class="button"
        onclick={switchTheme}>Switch the panel's theme</button
    >

    <h2>Spring motion</h2>
    <p>The marker is at the {moved ? "end" : "start"}.</p>
    <div
        class="motion-spring"
        data-moved={moved ? "" : undefined}
        aria-hidden="true"
    >
        <div class="motion-spring-marker"></div>
    </div>
    <button
        type="button"
        class="button"
        onclick={() => (moved = !moved)}>Move the marker</button
    >

    <h2>Terminal transcript</h2>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (a scrolling code block is a tab stop so a keyboard can scroll it, WCAG 2.1.1) -->
    <pre
        class="code-block motion-terminal"
        tabindex="0"
        aria-label="Installing the Svelte catalog"><code
            ><kbd>npm install @lilydesignsystem/svelte-headless</kbd>
<samp>added 1 package in 2s</samp></code
        ></pre>
    <p id="top-of-recipes">Source: <code>docs/patterns/motion/index.md</code>.</p>
</main>

<style>
    /* Still (reduced motion, or paused): the items wrap and the copy is not drawn, so nothing is clipped (WCAG 1.4.10). */
    .motion-marquee-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem 2rem;
        margin: 0;
        padding-inline: 1rem;
        list-style: none;
    }
    .motion-marquee-list[aria-hidden="true"] {
        display: none;
    }
    /* The curves and durations are spring-easing.mjs's output for spatial-default and effects-default. */
    .motion-spring {
        margin-block-end: 0.5rem;
        border: 1px solid currentColor;
        padding: 0.25rem;
    }
    .motion-spring-marker {
        inline-size: 3rem;
        block-size: 3rem;
        background-color: #1d4ed8;
    }
    .motion-spring[data-moved] .motion-spring-marker {
        margin-inline-start: calc(100% - 3rem);
        background-color: #15803d;
    }
    @media (prefers-reduced-motion: no-preference) {
        :global(.motion-discrete),
        :global(.motion-discrete::backdrop) {
            opacity: 0;
            transition:
                opacity 200ms ease,
                translate 200ms ease,
                overlay 200ms allow-discrete,
                display 200ms allow-discrete;
        }
        :global(.motion-discrete:not([open], :popover-open)) {
            translate: 0 1rem;
        }
        :global(.motion-discrete:is([open], :popover-open)),
        :global(.motion-discrete[open]::backdrop) {
            opacity: 1;
        }
        @starting-style {
            :global(.motion-discrete:is([open], :popover-open)),
            :global(.motion-discrete[open]::backdrop) {
                opacity: 0;
            }
            :global(.motion-discrete:is([open], :popover-open)) {
                translate: 0 1rem;
            }
        }
        .motion-spring-marker {
            transition:
                margin-inline-start 325ms
                    linear(
                        0,
                        0.0203,
                        0.0715,
                        0.1417,
                        0.2221,
                        0.3065,
                        0.3902,
                        0.4703,
                        0.545,
                        0.613,
                        0.674,
                        0.7279,
                        0.7749,
                        0.8154,
                        0.8499,
                        0.8791,
                        0.9035,
                        0.9238,
                        0.9405,
                        0.9541,
                        0.9651,
                        0.9739,
                        0.9809,
                        0.9863,
                        0.9906,
                        0.9938,
                        0.9962,
                        0.998,
                        0.9993,
                        1.0002,
                        1.0008,
                        1.0012,
                        1.0014,
                        1.0015,
                        1.0015,
                        1.0015,
                        1.0014,
                        1.0013,
                        1.0011,
                        1.001,
                        1
                    ),
                background-color 231ms
                    linear(
                        0,
                        0.0229,
                        0.0788,
                        0.1532,
                        0.2361,
                        0.3208,
                        0.403,
                        0.4802,
                        0.5509,
                        0.6146,
                        0.6711,
                        0.7207,
                        0.7638,
                        0.801,
                        0.8329,
                        0.8601,
                        0.8832,
                        0.9027,
                        0.9191,
                        0.9329,
                        0.9445,
                        0.9541,
                        0.9621,
                        0.9688,
                        0.9743,
                        0.9789,
                        0.9827,
                        0.9858,
                        0.9884,
                        0.9905,
                        0.9922,
                        0.9936,
                        0.9948,
                        0.9958,
                        0.9965,
                        0.9972,
                        0.9977,
                        0.9981,
                        0.9985,
                        0.9988,
                        1
                    );
        }
        .motion-marquee:not([data-paused]) .motion-marquee-viewport {
            overflow: hidden;
        }
        .motion-marquee:not([data-paused]) .motion-marquee-track {
            display: flex;
            inline-size: max-content;
            animation: motion-marquee 30s linear infinite;
        }
        .motion-marquee:not([data-paused]) .motion-marquee-list {
            flex-wrap: nowrap;
        }
        .motion-marquee:not([data-paused]) .motion-marquee-list[aria-hidden="true"] {
            display: flex;
        }
        .motion-marquee:hover .motion-marquee-track,
        .motion-marquee:focus-within .motion-marquee-track {
            animation-play-state: paused;
        }
        :global(.statistic-value[data-changed]) {
            animation: motion-statistic-arrive 300ms ease-out;
        }
        @supports (animation-timeline: view()) {
            .motion-fade-in {
                animation: motion-fade-in linear both;
                animation-timeline: view();
                animation-range: entry 0% cover 25%;
            }
        }
    }
    @media (prefers-reduced-motion: reduce) {
        :global(::view-transition-group(*)),
        :global(::view-transition-old(*)),
        :global(::view-transition-new(*)) {
            animation: none;
        }
    }
    .motion-fade-in:focus-within {
        animation: none;
    }
    .motion-statistic .statistic-value {
        display: inline-block;
    }
    .motion-theme-box {
        padding: 1rem;
        border: 1px solid currentColor;
    }
    .motion-theme-box[data-demo-theme="dark"] {
        background: #1f2937;
        color: #f9fafb;
    }
    .motion-terminal :global(kbd::before) {
        content: "$ " / "";
    }
    .motion-terminal {
        overflow-x: auto;
    }
    @keyframes motion-marquee {
        to {
            transform: translateX(-50%);
        }
    }
    @keyframes motion-statistic-arrive {
        from {
            transform: translateY(0.4em);
            opacity: 0.4;
        }
    }
    /* Move, never fade: text faded below full opacity fails contrast (WCAG 1.4.3) for as long as it is faint. */
    @keyframes motion-fade-in {
        from {
            transform: translateY(1.5rem);
        }
    }
</style>
