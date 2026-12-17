<script lang="ts">
    // ClippedText: a composition, not a catalog component (tasks.md P96-T15, from the Roadmaps tracker's "Reading and
    // editing records", the long field). A text block and a Button with aria-expanded and aria-controls.
    //
    // - The line limit is the caller's CSS: it clamps the body while it carries data-clamped. This composition only
    //   measures whether the clamp clips anything, and offers "Show more" only then.
    // - It measures again when the body is resized (a narrower column, a zoom), when its text changes (a language change
    //   swaps it), and when a font finishes loading (a web font is wider or narrower than its fallback, and a clamped box
    //   keeps its height, so a resize observer would not see it).
    // - While open, "Show less" stays, even if the text would now fit. After it is pressed, the button stays while it
    //   has focus, even if the text fits, and goes once focus leaves: a focused control never vanishes under the person.
    // - Nothing is measured while the text is open: every observer stops until it closes again.
    import Button from "#lib/components/Button/Button.svelte";
    import type { Snippet } from "svelte";

    let {
        open = $bindable(false),
        moreLabel,
        lessLabel,
        lang = undefined,
        children,
    }: {
        /** Whether the whole text shows. Bindable. */
        open?: boolean;
        /** The button's text while the text is clipped, such as "Show more of the description". */
        moreLabel: string;
        /** The button's text while the whole text shows. */
        lessLabel: string;
        /** The text's language, when it differs from the page's. */
        lang?: string;
        /** The text. */
        children: Snippet;
    } = $props();

    const uid = $props.id();
    const bodyId = `clipped-text-${uid}`;
    let body: HTMLElement | undefined = $state();
    let clipped = $state(false);
    // The button keeps its place while it has focus after closing, even when the text now fits.
    let holding = $state(false);

    function measure() {
        if (!body || open) return;
        clipped =
            body.scrollHeight > body.clientHeight + 1 || body.scrollWidth > body.clientWidth + 1;
    }

    $effect(() => {
        const element = body;
        if (!element || open) return;
        measure();
        const resized = new ResizeObserver(measure);
        resized.observe(element);
        const changed = new MutationObserver(measure);
        changed.observe(element, { childList: true, characterData: true, subtree: true });
        const fonts = typeof document !== "undefined" ? document.fonts : undefined;
        fonts?.addEventListener("loadingdone", measure);
        void fonts?.ready.then(measure);
        return () => {
            resized.disconnect();
            changed.disconnect();
            fonts?.removeEventListener("loadingdone", measure);
        };
    });

    function toggle(event: MouseEvent) {
        open = !open;
        // Closing: keep the button while it has focus, whatever the next measurement says.
        if (!open && document.activeElement === event.currentTarget) holding = true;
    }
</script>

<div
    class="clipped-text"
    data-clipped={clipped ? "" : undefined}
>
    <div
        id={bodyId}
        class="clipped-text-body"
        data-clamped={open ? undefined : ""}
        {lang}
        bind:this={body}
    >
        {@render children()}
    </div>
    {#if open || clipped || holding}
        <Button
            type="button"
            class="clipped-text-toggle"
            aria-expanded={open}
            aria-controls={bodyId}
            onclick={toggle}
            onblur={() => (holding = false)}>{open ? lessLabel : moreLabel}</Button
        >
    {/if}
</div>
