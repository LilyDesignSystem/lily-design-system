"use client";

// RecordTable: a composition, not a catalog component (tasks.md P96-T25 and P96-T36, ported from the SvelteKit
// examples in P96-T42). A table row and its narrow card: the same records as a Table where its container is wide, and
// as a list of cards where it is narrow.
//
// - One form is rendered, never both: a page without the stylesheet, a reader mode or a search engine sees one list
//   of records, not the same records twice. A table restyled with display: block would lose its table semantics in
//   some browsers, so the table stays a table and the cards are a list.
// - Which one: `view` when the caller chooses ("table" or "cards"); otherwise a ResizeObserver on the wrapper, which
//   is the size container, picks the table once the space given is at least `tableFrom` rem wide (40 by default,
//   so it follows the reader's font size), and the cards below that, like a container query. Before it has
//   measured (server rendering, no script) it renders the cards, the narrow layout, which never scrolls sideways.
//   With `view` set, nothing is observed.
// - Focus survives the change: a focused link in one form moves to the same row's link in the other. The observer
//   notes the focused row before it changes the form, and the new form's row takes focus once it is in the DOM.
// - data-view on the wrapper says which form is shown, for the consumer's CSS.
// - The first column is each row's header (th scope="row"), and in a card its heading: with href, a link, so the row
//   and its card lead to the same place.
// - A card is a description list: each value keeps its column's name beside it, as a table cell keeps its header.
// - The caller keeps the columns, their order and their words.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Table from "@lily/Table";
import TableHead from "@lily/TableHead";
import TableBody from "@lily/TableBody";
import TableRow from "@lily/TableRow";
import TableTH from "@lily/TableTH";
import TableTD from "@lily/TableTD";
import "@/assets/css/review-and-lists.css";

/** A column: a key into each row's cells, and its visible heading. */
export type RecordColumn = { key: string; label: string };
/** A row: an id, the text of each cell, and an optional link for its first cell. */
export type RecordRow = { id: string; cells: Record<string, string>; href?: string };

const FOCUSABLE = "a[href], button, input, select, textarea, [tabindex]";

export default function RecordTable({
    label,
    columns,
    rows,
    view,
    tableFrom = 40,
}: {
    /** Names the table and the card list. */
    label: string;
    /** The first column is each row's header and each card's heading. */
    columns: RecordColumn[];
    rows: RecordRow[];
    /** The caller's choice of form; when unset, the space the wrapper is given decides. */
    view?: "table" | "cards";
    /** With no view: the inline size, in rem, from which the table is shown. */
    tableFrom?: number;
}) {
    const [first, ...rest] = columns;
    const wrapper = useRef<HTMLDivElement>(null);
    const [measured, setMeasured] = useState<"table" | "cards" | undefined>(undefined);
    const shown = view ?? measured ?? "cards";
    const focusedRow = useRef<string | undefined>(undefined);
    const current = useRef(shown);
    current.current = shown;

    // Watch the wrapper's inline size only while the caller has not chosen a form (unused means free).
    useEffect(() => {
        const node = wrapper.current;
        if (view || !node) return;
        const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const pick = (inline: number) => {
            const next = inline >= tableFrom * rem() ? "table" : "cards";
            if (next === current.current) return;
            // Note the focused row before the form changes, so the new form can take focus back.
            const active = document.activeElement;
            focusedRow.current =
                active && node.contains(active)
                    ? (active.closest<HTMLElement>("[data-row]")?.dataset.row ?? undefined)
                    : undefined;
            setMeasured(next);
        };
        const observer = new ResizeObserver((entries) => {
            const entry = entries[entries.length - 1];
            pick(entry.contentBoxSize?.[0]?.inlineSize ?? entry.contentRect.width);
        });
        observer.observe(node);
        pick(node.clientWidth);
        return () => observer.disconnect();
    }, [view, tableFrom]);

    // Keep focus on the same row when the form changes.
    useLayoutEffect(() => {
        const row = focusedRow.current;
        focusedRow.current = undefined;
        const node = wrapper.current;
        if (!row || !node || node.contains(document.activeElement)) return;
        [...node.querySelectorAll<HTMLElement>("[data-row]")]
            .find((el) => el.dataset.row === row)
            ?.querySelector<HTMLElement>(FOCUSABLE)
            ?.focus();
    }, [shown]);

    const firstCell = (row: RecordRow) =>
        row.href ? <a href={row.href}>{row.cells[first.key]}</a> : row.cells[first.key];

    return (
        <div
            ref={wrapper}
            className="record-table"
            data-view={shown}
        >
            {shown === "table" ? (
                <Table label={label}>
                    <TableHead>
                        <TableRow>
                            {columns.map((column) => (
                                <TableTH
                                    key={column.key}
                                    scope="col"
                                >
                                    {column.label}
                                </TableTH>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.map((row) => (
                            <TableRow
                                key={row.id}
                                data-row={row.id}
                            >
                                <TableTH scope="row">{firstCell(row)}</TableTH>
                                {rest.map((column) => (
                                    <TableTD key={column.key}>{row.cells[column.key]}</TableTD>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            ) : (
                <ul
                    className="record-table-cards"
                    aria-label={label}
                >
                    {rows.map((row) => (
                        <li
                            key={row.id}
                            className="record-table-card"
                            data-row={row.id}
                        >
                            <h3>{firstCell(row)}</h3>
                            <dl>
                                {rest.map((column) => (
                                    <div key={column.key}>
                                        <dt>{column.label}</dt>
                                        <dd>{row.cells[column.key]}</dd>
                                    </div>
                                ))}
                            </dl>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
