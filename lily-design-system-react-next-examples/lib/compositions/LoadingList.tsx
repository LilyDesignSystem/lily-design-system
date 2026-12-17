// LoadingList: a composition, not a catalog component (tasks.md P96-T25, ported from the SvelteKit examples in
// P96-T42). Skeleton placeholders while a list loads, EmptyState when it has nothing, the items when it has some, and
// one status message for the whole list.
//
// - One live region for the list, kept in the DOM in every state, so each change of state is said once: the caller's
//   loadingText, then its readyText(count) or emptyText. Nothing else in the list is live.
// - No aria-busy on the list: a live region inside a busy one is held back by some screen readers until it ends.
// - The placeholders are aria-hidden (Skeleton is too), so a screen reader hears the status, not a list of blanks.
// - The caller keeps control: the number of placeholders, the column count (data-columns, read by the consumer's CSS)
//   and the empty state's heading, text and action (empty). Placeholders and items share one grid, so the loaded
//   list lands where its placeholders were.
// - Roadmaps-side, not here: fetching, retrying and what a failure says.

import type { ReactNode } from "react";
import Skeleton from "@lily/Skeleton";
import EmptyState from "@lily/EmptyState";
import ScreenReaderSpan from "@lily/ScreenReaderSpan";
import "@/assets/css/review-and-lists.css";

export default function LoadingList<T extends { id: string }>({
    loading,
    items,
    label,
    loadingText,
    readyText,
    emptyText,
    placeholders = 6,
    columns = 3,
    shapes = ["stripe", "title", "meta", "line"],
    item,
    empty,
}: {
    /** Whether the list is still loading. */
    loading: boolean;
    items: T[];
    /** Names the loaded list. */
    label: string;
    /** Said once when loading starts. */
    loadingText: string;
    /** Said once when items arrive, in the caller's words and plural forms; nothing is said without it. */
    readyText?: (count: number) => string;
    /** Said once when the list turns out to be empty (the empty state itself is not live). */
    emptyText: string;
    /** How many placeholders to show while loading. */
    placeholders?: number;
    /** The column count for the consumer's CSS (data-columns). */
    columns?: number;
    /** One Skeleton per shape in each placeholder (data-shape), standing for the lines of an item. */
    shapes?: string[];
    /** One loaded item, inside its <li>. */
    item: (entry: T) => ReactNode;
    /** The empty state's heading, text and action. */
    empty: ReactNode;
}) {
    const status = loading
        ? loadingText
        : items.length === 0
          ? emptyText
          : (readyText?.(items.length) ?? "");

    return (
        <div
            className="loading-list"
            data-state={loading ? "loading" : items.length === 0 ? "empty" : "ready"}
            data-columns={columns}
        >
            <ScreenReaderSpan
                className="loading-list-status"
                role="status"
            >
                {status}
            </ScreenReaderSpan>
            {loading ? (
                <ul
                    className="loading-list-placeholders"
                    aria-hidden="true"
                >
                    {Array.from({ length: placeholders }, (_, index) => (
                        <li
                            key={index}
                            className="loading-list-placeholder"
                        >
                            {shapes.map((shape, i) => (
                                <Skeleton
                                    key={i}
                                    data-shape={shape}
                                />
                            ))}
                        </li>
                    ))}
                </ul>
            ) : items.length === 0 ? (
                <EmptyState>{empty}</EmptyState>
            ) : (
                <ul
                    className="loading-list-items"
                    aria-label={label}
                >
                    {items.map((entry) => (
                        <li
                            key={entry.id}
                            className="loading-list-item"
                        >
                            {item(entry)}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
