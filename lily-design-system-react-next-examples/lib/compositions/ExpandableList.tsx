"use client";

// ExpandableList: a composition, not a catalog component (tasks.md P96-T15, ported from the SvelteKit examples in
// P96-T42). CollectionList (a native <ul>) + one Expander per row.
//
// - Each row's disclosure is one <button aria-expanded aria-controls> holding the row's summary, so a pointer press
//   anywhere on the summary and Enter or Space on the button both open it.
// - The row's own actions (Move, Edit) sit beside the button in .expander-actions, never inside it: each keeps its
//   own target and its own tab stop, and pressing one never opens or closes the row.
// - Which rows are open is the caller's (`expanded`, the open ids), so a row stays open across a re-sort or a filter.
// - Closing a row whose details held focus returns focus to its button (Expander does this).

import type { ReactNode } from "react";
import CollectionList from "@lily/CollectionList";
import Expander from "@lily/Expander";

/** One row: an opaque id the caller keeps, and whatever else its render functions read. */
export type ExpandableRow = { id: string };

export default function ExpandableList<T extends ExpandableRow>({
    rows,
    expanded,
    onExpandedChange,
    label,
    rowLabel,
    summary,
    details,
    actions,
}: {
    rows: T[];
    /** The ids of the open rows. */
    expanded: string[];
    onExpandedChange: (expanded: string[]) => void;
    /** Names the list, when the heading above it does not. */
    label?: string;
    /** Each row's name: the button's name when the summary is not text. */
    rowLabel: (row: T) => string;
    /** The button's content: phrasing content only, no controls. */
    summary: (row: T, open: boolean) => ReactNode;
    /** What opening the row shows. */
    details: (row: T) => ReactNode;
    /** The row's own controls, beside the button. */
    actions?: (row: T) => ReactNode;
}) {
    function setOpen(id: string, open: boolean) {
        onExpandedChange(
            open ? [...expanded.filter((e) => e !== id), id] : expanded.filter((e) => e !== id),
        );
    }

    return (
        <CollectionList
            className="expandable-list"
            label={label}
        >
            {rows.map((row) => {
                const open = expanded.includes(row.id);
                return (
                    <li
                        key={row.id}
                        className="expandable-list-row"
                        data-row-id={row.id}
                    >
                        {/* region={false}: an open row is part of the list, not a landmark of its own. */}
                        <Expander
                            label={rowLabel(row)}
                            region={false}
                            expanded={open}
                            onChange={(next: boolean) => setOpen(row.id, next)}
                            trigger={summary(row, open)}
                            actions={actions?.(row)}
                        >
                            {details(row)}
                        </Expander>
                    </li>
                );
            })}
        </CollectionList>
    );
}
