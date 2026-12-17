<script lang="ts">
    // A bar of unsaved changes (tasks.md P96-T18, from the Roadmaps tracker's "UnsavedChangesBar"; Roadmaps' pending bar
    // is the case). The UnsavedChanges composition is a labelled region, not ActionBar's toolbar: Publish and Discard are
    // each a Tab stop, and only the status line is live, so saving, failure and retry are each said once, the bar is not
    // announced again, and focus stays on the button that was pressed. The page decides what is safe; here a checkbox
    // makes the next publish fail. e2e/unsaved-changes.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import CheckboxInput from "#lib/components/CheckboxInput/CheckboxInput.svelte";
    import UnsavedChanges from "#lib/compositions/UnsavedChanges.svelte";

    // English plural forms from Intl.PluralRules; another language brings its own forms and words.
    const plural = new Intl.PluralRules("en");
    const changes = (n: number) => `${n} ${plural.select(n) === "one" ? "change" : "changes"}`;

    let count = $state(3);
    let phase = $state<"idle" | "saving" | "failed" | "saved">("idle");
    let failNext = $state(true);
    let attempts = $state(0);

    const message = $derived(
        phase === "saving"
            ? `Publishing ${changes(count)}…`
            : phase === "failed"
              ? `Could not publish. Your ${changes(count)} are kept. Try again.`
              : phase === "saved"
                ? "All changes published."
                : count === 0
                  ? "No unsaved changes."
                  : `${changes(count)} not yet published.`,
    );

    async function publish() {
        // A second activation while publishing is refused by the button (disabledFocusable), so this runs once.
        attempts += 1;
        phase = "saving";
        await new Promise((resolve) => setTimeout(resolve, 600));
        if (failNext) {
            failNext = false;
            phase = "failed";
            return;
        }
        count = 0;
        phase = "saved";
    }

    function discard() {
        count = 0;
        phase = "idle";
    }
</script>

<svelte:head>
    <title>A bar of unsaved changes — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>A bar of unsaved changes</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>
        You have edited three roadmap items. Publish them, or discard them. The first publish fails,
        as a lost connection would; publish again to retry. Focus stays on the button you pressed.
    </p>
    <label>
        <CheckboxInput bind:checked={failNext} />
        Make the next publish fail
    </label>

    <div
        class="unsaved-changes-demo"
        data-attempts={attempts}
    >
        <UnsavedChanges
            label="Unsaved changes"
            {message}
            state={phase}
        >
            <Button
                disabled={phase === "saving" || count === 0}
                disabledFocusable
                aria-busy={phase === "saving" ? "true" : undefined}
                onclick={publish}>Publish changes</Button
            >
            <Button
                disabled={phase === "saving" || count === 0}
                disabledFocusable
                onclick={discard}>Discard changes</Button
            >
        </UnsavedChanges>
    </div>
</main>
