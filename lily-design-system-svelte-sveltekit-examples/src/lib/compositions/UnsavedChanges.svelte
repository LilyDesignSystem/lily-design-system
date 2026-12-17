<script lang="ts">
    // UnsavedChanges: a composition, not a catalog component (tasks.md P96-T18, from the Roadmaps tracker's
    // "UnsavedChangesBar"). A labelled region (<section aria-label>, a region landmark) holding one status line and the
    // caller's actions.
    //
    // Why not ActionBar: ActionBar is for bulk actions on a selection. It is role="toolbar", so it is one Tab stop with
    // the arrow keys between its buttons, and it is built around a selected count with a clear-selection button. A bar
    // of pending changes has no selection; its Publish and Discard are ordinary buttons, each its own Tab stop, beside a
    // message. So this is a region, not a toolbar, and no component is added (the catalog stays at 674).
    //
    // - Only the message is live (role="status"), so a change to it (saving, failed, saved) is said once, and the
    //   region, its name and its buttons are not announced again.
    // - The words, the count and plural forms are the caller's: message is a finished string.
    // - The caller's buttons stay put through saving, failure and retry: mark a busy one with Button's disabled and
    //   disabledFocusable (aria-disabled, the click refused) and aria-busy, never the native disabled, which would
    //   drop focus to the page.
    // - The app decides whether publishing, discarding or reconnecting is safe; data-state is for the consumer's CSS.
    import "#lib/css/review-and-lists.css";
    import type { Snippet } from "svelte";

    let {
        label,
        message,
        state = "idle",
        children,
    }: {
        /** Names the region, such as "Unsaved changes". */
        label: string;
        /** The status line, in the caller's words: "3 unsaved changes", "Publishing…", "Could not publish." */
        message: string;
        /** For the consumer's CSS only. */
        state?: "idle" | "saving" | "failed" | "saved";
        /** The caller's actions. */
        children: Snippet;
    } = $props();
</script>

<section
    class="unsaved-changes"
    aria-label={label}
    data-state={state}
>
    <p
        class="unsaved-changes-message"
        role="status"
    >
        {message}
    </p>
    <div class="unsaved-changes-actions">
        {@render children()}
    </div>
</section>
