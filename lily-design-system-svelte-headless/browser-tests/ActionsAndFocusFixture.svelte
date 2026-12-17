<!--
    Actions and focus (tasks.md P96-T23; the Roadmaps tracker, "P0 · Headless and Themes — Actions and focus"): a Button,
    a link styled as an action and an unstyled disclosure, in standard, compact and icon-only sizes with leading and
    trailing icons, and a pending action that keeps focus. actions-and-focus.browser.ts renders it under every reference
    theme; the Button story shows it. Every word here is the example's: the components take it through their props and
    children, so a translation swaps the strings and nothing else.

    How a theme tells the variants apart, with no class of Lily's beyond each component's own:
    - standard: .button (every reference theme's shared button rule);
    - compact: a scope that sets the --lily-button-* density variables (here .actions-compact, the consumer's class);
    - icon-only: .icon-button, named by its label prop; the icon is aria-hidden;
    - leading or trailing icon: the svg's place among the children; the button rule's inline-flex and gap space it, and
      the order follows the writing direction, so right-to-left needs nothing more;
    - a link styled as an action: .action-link (an <a>, so it goes somewhere; it has no disabled or busy state);
    - an unstyled disclosure: Expander's .expander-trigger, which the button rule does not match, so it keeps the
      surrounding text's weight and wraps like it;
    - pending: aria-busy="true" with aria-disabled="true" (Button's disabledFocusable), never the native disabled.
-->
<script lang="ts">
    import ActionLink from "../components/ActionLink/ActionLink.svelte";
    import Button from "../components/Button/Button.svelte";
    import Expander from "../components/Expander/Expander.svelte";
    import IconButton from "../components/IconButton/IconButton.svelte";

    let {
        publish = () => Promise.resolve(),
    }: {
        /** The request the pending action makes; the browser test settles it. */
        publish?: () => Promise<void>;
    } = $props();

    let busy = $state(false);
    let outcome = $state("");

    // No guard of its own: while busy, Button's disabledFocusable refuses the click, Enter and Space.
    async function onPublish() {
        busy = true;
        outcome = "";
        try {
            await publish();
            outcome = "Published.";
        } catch {
            outcome = "Publishing failed. Try again.";
        } finally {
            busy = false;
        }
    }
</script>

{#snippet plus()}
    <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"><path d="M8 3v10M3 8h10" /></svg
    >
{/snippet}

{#snippet arrow()}
    <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg
    >
{/snippet}

<section
    class="actions-standard"
    aria-label="Standard actions"
>
    <Button id="standard">Save draft</Button>
    <Button id="leading">{@render plus()} Add item</Button>
    <Button id="trailing">Next step {@render arrow()}</Button>
    <IconButton
        id="icon-only"
        label="Add item"
    >
        {@render plus()}
    </IconButton>
    <ActionLink
        id="link"
        href="#new-roadmap">{@render plus()} Create a roadmap</ActionLink
    >
</section>

<section
    class="actions-compact"
    aria-label="Compact actions"
    style="--lily-button-min-height: 2rem; --lily-button-padding-block: 0.25rem; --lily-button-padding-inline: 0.75rem"
>
    <Button id="compact">Save draft</Button>
    <Button id="compact-leading">{@render plus()} Add item</Button>
    <Button id="compact-trailing">Next step {@render arrow()}</Button>
    <ActionLink
        id="compact-link"
        href="#all-roadmaps">All roadmaps {@render arrow()}</ActionLink
    >
</section>

<div class="actions-text">
    <p id="sentence">Changes are saved as a draft until they are published.</p>
    <Expander
        id="disclosure"
        label="What happens to my changes when somebody else is editing the same roadmap at the same time?"
        region={false}
    >
        <p>The later change is kept and the earlier one is shown beside it.</p>
    </Expander>
</div>

<div class="actions-pending">
    <Button
        id="publish"
        disabled={busy}
        disabledFocusable
        aria-busy={busy ? "true" : undefined}
        onclick={onPublish}>Publish</Button
    >
    <p
        id="outcome"
        role="status"
    >
        {outcome}
    </p>
</div>
