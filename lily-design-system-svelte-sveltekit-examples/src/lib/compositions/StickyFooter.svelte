<script lang="ts">
    // StickyFooter: a composition, not a catalog component (tasks.md P96-T13, from the Roadmaps tracker's "Layouts for
    // administration screens"). Footer, with named places for notices and actions, such as a form's Save and Cancel.
    //
    // - pinned is the app's decision, from its own media query: pin it on a screen tall enough, and leave it in the
    //   page flow on a short one (or one zoomed until it is short), where a fixed bar would cover most of the page.
    // - Empty (no notices and no actions rendered) it collapses to nothing and measures 0.
    // - Pinned, it is capped at half the viewport and its notices scroll while the actions stay in view. Once they
    //   scroll, the notices become a labelled region with a tab stop, so a keyboard can scroll them (noticesLabel).
    // - onmeasure reports the footer's block size while it is pinned, and 0 when it is not or is empty. The app sets
    //   --lily-fixed-bar-block-end on the root from it, so the themes' scroll-padding keeps a focused control clear of
    //   the footer (WCAG 2.2 SC 2.4.11). The footer does not write to the document itself.
    // - While pinned, a control that takes focus and is still under the footer is scrolled clear of it. Chromium and
    //   Firefox already do this from the scroll padding; WebKit scrolls only far enough to show a text field's caret,
    //   leaving the rest of a tall field under the footer. Scrolling it into view with block "nearest" honours the same
    //   scroll padding in every engine, and does nothing when the control is already clear. In the flow, no listener.
    import type { Snippet } from "svelte";
    import Footer from "#lib/components/Footer/Footer.svelte";
    import { blockSize } from "./block-size";
    import "#lib/css/admin-layouts.css";

    let {
        class: className = "",
        label = undefined,
        pinned = false,
        noticesLabel,
        notices = undefined,
        actions = undefined,
        onmeasure = undefined,
        ...restProps
    }: {
        class?: string;
        /** An accessible name for the footer. */
        label?: string;
        /** Fixed to the bottom of the viewport (the app decides, by screen height); otherwise in the page flow. */
        pinned?: boolean;
        /** Names the notices once they scroll (a region with a tab stop). */
        noticesLabel: string;
        /** Notices, each one element; none renders nothing. */
        notices?: Snippet;
        /** Actions, such as Save and Cancel; none renders nothing. */
        actions?: Snippet;
        /** The footer's block size in CSS pixels while pinned; 0 when it is in the flow or empty. */
        onmeasure?: (size: number) => void;
        [key: string]: unknown;
    } = $props();

    let scrolls = $state(false);

    // Report the pinned size, and 0 when the footer is in the flow, so the app's scroll padding follows it. Reading
    // pinned here (not in the callback) re-runs the attachment when the app pins or unpins the footer.
    function measure(node: HTMLElement) {
        const fixed = pinned;
        return blockSize((size) => onmeasure?.(fixed ? size : 0))(node);
    }

    // While pinned: after the browser's own focus scroll, bring a focused control still under the footer clear of it.
    function keepFocusClear(node: HTMLElement) {
        if (!pinned) return;
        let frame = 0;
        const onfocusin = (event: FocusEvent) => {
            const target = event.target;
            if (!(target instanceof HTMLElement) || node.contains(target)) return;
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const top = node.getBoundingClientRect().top;
                if (target.getBoundingClientRect().bottom > top + 0.5) {
                    target.scrollIntoView({ block: "nearest", inline: "nearest" });
                }
            });
        };
        document.addEventListener("focusin", onfocusin);
        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener("focusin", onfocusin);
        };
    }

    // Whether the notices overflow their capped box: watched only while pinned (in the flow they never scroll).
    function overflow(node: HTMLElement) {
        if (!pinned) {
            scrolls = false;
            return;
        }
        const check = () => (scrolls = node.scrollHeight > node.clientHeight + 1);
        const observer = new ResizeObserver(check);
        observer.observe(node);
        for (const child of node.children) observer.observe(child);
        const children = new MutationObserver(() => {
            for (const child of node.children) observer.observe(child);
            check();
        });
        children.observe(node, { childList: true });
        check();
        return () => {
            observer.disconnect();
            children.disconnect();
            scrolls = false;
        };
    }
</script>

<Footer
    class={["sticky-footer", className]}
    {label}
    data-pinned={pinned || undefined}
    {@attach measure}
    {@attach keepFocusClear}
    {...restProps}
>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div
        class="footer-notices"
        role={scrolls ? "region" : undefined}
        aria-label={scrolls ? noticesLabel : undefined}
        tabindex={scrolls ? 0 : undefined}
        data-scrolls={scrolls || undefined}
        {@attach overflow}
    >
        {@render notices?.()}
    </div>
    <div class="footer-actions">
        {@render actions?.()}
    </div>
</Footer>
