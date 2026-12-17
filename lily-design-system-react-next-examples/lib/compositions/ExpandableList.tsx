"use client";

// ExpandableList: a composition, not a catalog component (tasks.md P96-T15, ported from the SvelteKit examples in
// P96-T42). CollectionList (a native <ul>) + one disclosure per row.
//
// - Each row's disclosure is one <button aria-expanded aria-controls> holding the row's summary, so a pointer press
//   anywhere on the summary and Enter or Space on the button both open it.
// - The row's own actions (Move, Edit) sit beside the button in .expander-actions, never inside it: each keeps its
//   own target and its own tab stop, and pressing one never opens or closes the row.
// - Which rows are open is the caller's (`expanded`, the open ids), so a row stays open across a re-sort or a filter.
// - Closing a row whose details held focus returns focus to its button.
//
// React difference from the Svelte reference: the Svelte Expander takes a trigger snippet, an actions snippet and
// region={false} (tasks.md P85-T7); the React Expander takes only a text label and always renders a region, so each
// row here writes the Expander's markup itself (.expander, .expander-trigger, .expander-actions, .expander-content),
// the same classes the themes style. Porting those props to the React Expander is listed with P96-T42.

import { useId, useRef, type ReactNode } from "react";
import CollectionList from "@lily/CollectionList";

/** One row: an opaque id the caller keeps, and whatever else its render functions read. */
export type ExpandableRow = { id: string };

function Row<T extends ExpandableRow>({
    row,
    open,
    setOpen,
    summary,
    details,
    actions,
}: {
    row: T;
    open: boolean;
    setOpen: (open: boolean) => void;
    summary: (row: T, open: boolean) => ReactNode;
    details: (row: T) => ReactNode;
    actions?: (row: T) => ReactNode;
}) {
    const contentId = `expandable-list-${useId()}`;
    const trigger = useRef<HTMLButtonElement>(null);
    const content = useRef<HTMLDivElement>(null);

    function toggle() {
        // Closing unmounts the details, so focus inside them would fall to the page: it returns to the button.
        const returnFocus = open && !!content.current?.contains(document.activeElement);
        setOpen(!open);
        if (returnFocus) requestAnimationFrame(() => trigger.current?.focus());
    }

    return (
        <li
            className="expandable-list-row"
            data-row-id={row.id}
        >
            <div className="expander">
                <button
                    ref={trigger}
                    type="button"
                    className="expander-trigger"
                    aria-expanded={open}
                    aria-controls={open ? contentId : undefined}
                    onClick={toggle}
                >
                    {summary(row, open)}
                </button>
                {actions && <div className="expander-actions">{actions(row)}</div>}
                {open && (
                    <div
                        ref={content}
                        id={contentId}
                        className="expander-content"
                    >
                        {details(row)}
                    </div>
                )}
            </div>
        </li>
    );
}

export default function ExpandableList<T extends ExpandableRow>({
    rows,
    expanded,
    onExpandedChange,
    label,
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
            {rows.map((row) => (
                <Row
                    key={row.id}
                    row={row}
                    open={expanded.includes(row.id)}
                    setOpen={(open) => setOpen(row.id, open)}
                    summary={summary}
                    details={details}
                    actions={actions}
                />
            ))}
        </CollectionList>
    );
}
