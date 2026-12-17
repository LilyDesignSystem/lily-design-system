// UnsavedChanges: a composition, not a catalog component (tasks.md P96-T18, ported from the SvelteKit examples in
// P96-T42). A labelled region (<section aria-label>, a region landmark) holding one status line and the caller's
// actions.
//
// Why not ActionBar: ActionBar is for bulk actions on a selection. It is role="toolbar", so it is one Tab stop with
// the arrow keys between its buttons, and it is built around a selected count with a clear-selection button. A bar
// of pending changes has no selection; its Publish and Discard are ordinary buttons, each its own Tab stop, beside a
// message. So this is a region, not a toolbar, and no component is added (the catalog stays at 674).
//
// - Only the message is live (role="status"), so a change to it (saving, failed, saved) is said once, and the
//   region, its name and its buttons are not announced again.
// - The words, the count and plural forms are the caller's: message is a finished string.
// - The caller's buttons stay put through saving, failure and retry: mark a busy one with aria-disabled (the click
//   refused) and aria-busy, never the native disabled, which would drop focus to the page.
// - The app decides whether publishing, discarding or reconnecting is safe; data-state is for the consumer's CSS.

import type { ReactNode } from "react";
import "@/assets/css/review-and-lists.css";

export default function UnsavedChanges({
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
    children: ReactNode;
}) {
    return (
        <section
            className="unsaved-changes"
            aria-label={label}
            data-state={state}
        >
            <p
                className="unsaved-changes-message"
                role="status"
            >
                {message}
            </p>
            <div className="unsaved-changes-actions">{children}</div>
        </section>
    );
}
