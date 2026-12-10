// SortableListItem component (Solid)
//
// one item in a sortable list, with move up and move down buttons. Each button reports the move; the consumer reorders its list. At an end the button that cannot move is
// aria-disabled, so it keeps focus, and does nothing. See components/sortable-list-item/AGENTS.md.

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";

export interface SortableListItemProps {
    class?: string;
    /** The move-up button's name, naming the item. */
    moveUpLabel: string;
    /** The move-down button's name, naming the item. */
    moveDownLabel: string;
    /** The item is first: move up is aria-disabled. */
    first?: boolean;
    /** The item is last: move down is aria-disabled. */
    last?: boolean;
    /** Move the item up in the consumer's list. */
    onMoveUp?: () => void;
    /** Move the item down in the consumer's list. */
    onMoveDown?: () => void;
    /** The item's content. */
    children?: JSX.Element;
    [key: string]: unknown;
}

// Keep focus on the pressed button once the consumer's list has re-rendered. A keyed update can move this item's <li>,
// and Chromium then drops focus to <body>. The microtask runs straight after the framework's own update, so a repeated
// key press never lands on <body>; the timer covers a render that is scheduled later.
function keepFocus(button: HTMLElement): void {
    const restore = () => {
        if (button.isConnected && document.activeElement !== button) button.focus();
    };
    queueMicrotask(restore);
    setTimeout(restore, 0);
}

export default function SortableListItem(props: SortableListItemProps) {
    const p = withDefaults({ class: "" as const, first: false, last: false }, props);
    const restProps = omit(
        p,
        "class",
        "moveUpLabel",
        "moveDownLabel",
        "first",
        "last",
        "onMoveUp",
        "onMoveDown",
        "children",
    );
    function move(event: MouseEvent, end: boolean, report?: () => void): void {
        if (end) return;
        report?.();
        keepFocus(event.currentTarget as HTMLElement);
    }
    return (
        <li
            class={`sortable-list-item ${p.class}`}
            {...restProps}
        >
            {p.children}
            <button
                type="button"
                class="sortable-list-item-up"
                aria-label={p.moveUpLabel}
                aria-disabled={p.first ? "true" : undefined}
                onClick={(event) => move(event, p.first, p.onMoveUp)}
            >
                {p.moveUpLabel}
            </button>
            <button
                type="button"
                class="sortable-list-item-down"
                aria-label={p.moveDownLabel}
                aria-disabled={p.last ? "true" : undefined}
                onClick={(event) => move(event, p.last, p.onMoveDown)}
            >
                {p.moveDownLabel}
            </button>
        </li>
    );
}
