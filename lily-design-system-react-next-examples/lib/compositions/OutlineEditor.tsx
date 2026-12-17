"use client";

// OutlineEditor: a trial composition, not a catalog component (tasks.md P96-T16, ported from the SvelteKit examples in
// P96-T42). Nested native lists + TextAreaInput + Button.
//
// - Controlled: the rows (stable id, depth, text) are the caller's. The outline only asks: every button press and
//   every keystroke is a request, and nothing changes until the caller changes `rows`.
// - The caller decides what is allowed: `refusal` gives the reason an action is refused for a row (no line above to
//   indent under, already at the top, the depth limit). A refused button stays focusable with aria-disabled; pressing
//   it says the reason in the status line, and focus stays.
// - After an accepted move the outline follows the row by its id: focus goes to the same button on the same row,
//   wherever it now is. After a removal focus goes to the line now in its place, else the one before.
// - Each line keeps its element while it stays at its level, so typing never moves the caret, and a line that grows
//   keeps it too.
// - ref.focusRow(id) puts focus in a line's field, for the caller's Undo.
// - Every word is the caller's.
//
// React difference from the Svelte reference: the React TextAreaInput has no autoResize, so each line grows here:
// CSS field-sizing where the browser has it, else its scroll height.

import { useId, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import Button from "@lily/Button";
import TextAreaInput from "@lily/TextAreaInput";

/** One line of the outline: a stable id, its depth (0 is the top) and its text. */
export type OutlineRow = { id: string; depth: number; text: string };
/** What a row's buttons ask for. */
export type OutlineAction = "indent" | "outdent" | "up" | "down" | "remove";
/** A request for the caller to accept or refuse. */
export type OutlineRequest =
    { action: OutlineAction; id: string } | { action: "text"; id: string; text: string };
/** What the caller can do with the outline. */
export type OutlineEditorHandle = { focusRow: (id: string) => void };

const ACTIONS: OutlineAction[] = ["indent", "outdent", "up", "down", "remove"];
const later = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn));

type Node = { row: OutlineRow; index: number; children: Node[] };

// The flat rows as a tree: a row's children are the deeper rows after it, up to the next row as shallow as it.
function toTree(rows: OutlineRow[]): Node[] {
    const top: Node[] = [];
    const stack: Node[] = [];
    rows.forEach((row, index) => {
        const node: Node = { row, index, children: [] };
        while (stack.length > 0 && stack[stack.length - 1].row.depth >= row.depth) stack.pop();
        (stack.length > 0 ? stack[stack.length - 1].children : top).push(node);
        stack.push(node);
    });
    return top;
}

// A line that grows with its text.
function Line({
    id,
    label,
    text,
    onText,
}: {
    id: string;
    label: string;
    text: string;
    onText: (text: string) => void;
}) {
    const field = useRef<HTMLTextAreaElement | null>(null);
    useLayoutEffect(() => {
        const node = field.current;
        if (!node) return;
        if (typeof CSS !== "undefined" && CSS.supports("field-sizing", "content")) {
            node.style.setProperty("field-sizing", "content");
            return;
        }
        node.style.height = "auto";
        const style = getComputedStyle(node);
        const borders =
            style.boxSizing === "border-box"
                ? parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
                : 0;
        node.style.height = `${node.scrollHeight + borders}px`;
    }, [text]);
    return (
        <TextAreaInput
            ref={field}
            id={id}
            label={label}
            value={text}
            rows={1}
            onChange={onText}
        />
    );
}

export default function OutlineEditor({
    ref,
    rows,
    label,
    rowLabel,
    actionLabel,
    refusal,
    onRequest,
    status,
}: {
    ref?: Ref<OutlineEditorHandle>;
    rows: OutlineRow[];
    /** Names the outline. */
    label: string;
    /** Each line's field label, such as "Detail 2". */
    rowLabel: (row: OutlineRow, index: number) => string;
    /** Each button's text, such as "Indent detail 2". */
    actionLabel: (action: OutlineAction, row: OutlineRow, index: number) => string;
    /** Why the caller refuses an action for a row, or null when it is allowed. */
    refusal: (action: OutlineAction, row: OutlineRow, index: number) => string | null;
    /** Every request. The caller accepts it by changing `rows`. */
    onRequest: (request: OutlineRequest) => void;
    /** The caller's words for the last accepted change (and its Undo), in the polite status line. */
    status?: string;
}) {
    const uid = useId();
    const root = useRef<HTMLDivElement>(null);
    const [refused, setRefused] = useState("");
    const fieldId = (id: string) => `outline-editor-${uid}-${id}`;

    function focusRow(id: string) {
        later(() => {
            const field = document.getElementById(fieldId(id)) as HTMLTextAreaElement | null;
            field?.focus();
            field?.setSelectionRange(field.value.length, field.value.length);
        });
    }
    useImperativeHandle(ref, () => ({ focusRow }));

    function press(action: OutlineAction, row: OutlineRow, index: number) {
        const why = refusal(action, row, index);
        if (why) {
            setRefused(why);
            return;
        }
        setRefused("");
        onRequest({ action, id: row.id });
        if (action === "remove") {
            // The rows the caller had: the line after the removed branch takes its place, else the one before.
            let end = index + 1;
            while (end < rows.length && rows[end].depth > row.depth) end++;
            const next = rows[end] ?? rows[index - 1];
            if (next) focusRow(next.id);
            return;
        }
        // Follow the row by id: the same button on the same row, wherever the move put it.
        later(() =>
            root.current
                ?.querySelector<HTMLElement>(
                    `[data-row-id="${CSS.escape(row.id)}"] > .outline-editor-actions [data-action="${action}"]`,
                )
                ?.focus(),
        );
    }

    const branch = (nodes: Node[]) => (
        <ul className="outline-editor-list">
            {nodes.map(({ row, index, children }) => (
                <li
                    key={row.id}
                    className="outline-editor-row"
                    data-row-id={row.id}
                    data-depth={row.depth}
                >
                    <label htmlFor={fieldId(row.id)}>{rowLabel(row, index)}</label>
                    <Line
                        id={fieldId(row.id)}
                        label={rowLabel(row, index)}
                        text={row.text}
                        onText={(text) => onRequest({ action: "text", id: row.id, text })}
                    />
                    <div className="outline-editor-actions">
                        {ACTIONS.map((action) => {
                            const why = refusal(action, row, index);
                            return (
                                <Button
                                    key={action}
                                    type="button"
                                    data-action={action}
                                    aria-disabled={why ? "true" : undefined}
                                    onClick={() => press(action, row, index)}
                                >
                                    {actionLabel(action, row, index)}
                                </Button>
                            );
                        })}
                    </div>
                    {children.length > 0 && branch(children)}
                </li>
            ))}
        </ul>
    );

    return (
        <div
            ref={root}
            className="outline-editor"
            role="group"
            aria-label={label}
        >
            {branch(toTree(rows))}
            <p
                className="outline-editor-status"
                role="status"
            >
                {refused || status || ""}
            </p>
        </div>
    );
}
