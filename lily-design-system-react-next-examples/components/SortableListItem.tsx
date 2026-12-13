// SortableListItem component (React)
//
// one item in a sortable list, with move up and move down buttons (and optionally move to the top and the bottom). Each button reports the move; the consumer reorders its list. At an end the button that cannot move is
// aria-disabled, so it keeps focus, and does nothing. See components/sortable-list-item/AGENTS.md.

import React from "react";

export interface SortableListItemProps {
    className?: string;
    /** The move-up button's name, naming the item. */
    moveUpLabel: string;
    /** The move-down button's name, naming the item. */
    moveDownLabel: string;
    /** The move-to-the-top button's name, such as "Move Milk to the top"; without it there is no such button. */
    moveFirstLabel?: string;
    /** The move-to-the-bottom button's name; without it there is no such button. */
    moveLastLabel?: string;
    /** The item is first: move up is aria-disabled. */
    first?: boolean;
    /** The item is last: move down is aria-disabled. */
    last?: boolean;
    /** Move the item up in the consumer's list. */
    onMoveUp?: () => void;
    /** Move the item down in the consumer's list. */
    onMoveDown?: () => void;
    /** Move the item to the top of the consumer's list. */
    onMoveFirst?: () => void;
    /** Move the item to the bottom of the consumer's list. */
    onMoveLast?: () => void;
    /** The item's content. */
    children?: React.ReactNode;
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

export default function SortableListItem({
    className = "",
    moveUpLabel,
    moveDownLabel,
    moveFirstLabel = undefined,
    moveLastLabel = undefined,
    first = false,
    last = false,
    onMoveUp = undefined,
    onMoveDown = undefined,
    onMoveFirst = undefined,
    onMoveLast = undefined,
    children,
    ...restProps
}: SortableListItemProps) {
    function move(event: React.MouseEvent<HTMLElement>, end: boolean, report?: () => void): void {
        if (end) return;
        report?.();
        keepFocus(event.currentTarget);
    }
    return (
        <li
            className={`sortable-list-item ${className}`}
            {...restProps}
        >
            {children}
            {moveFirstLabel && (
                <button
                    type="button"
                    className="sortable-list-item-first"
                    aria-label={moveFirstLabel}
                    aria-disabled={first ? "true" : undefined}
                    onClick={(event) => move(event, first, onMoveFirst)}
                >
                    {moveFirstLabel}
                </button>
            )}
            <button
                type="button"
                className="sortable-list-item-up"
                aria-label={moveUpLabel}
                aria-disabled={first ? "true" : undefined}
                onClick={(event) => move(event, first, onMoveUp)}
            >
                {moveUpLabel}
            </button>
            <button
                type="button"
                className="sortable-list-item-down"
                aria-label={moveDownLabel}
                aria-disabled={last ? "true" : undefined}
                onClick={(event) => move(event, last, onMoveDown)}
            >
                {moveDownLabel}
            </button>
            {moveLastLabel && (
                <button
                    type="button"
                    className="sortable-list-item-last"
                    aria-label={moveLastLabel}
                    aria-disabled={last ? "true" : undefined}
                    onClick={(event) => move(event, last, onMoveLast)}
                >
                    {moveLastLabel}
                </button>
            )}
        </li>
    );
}
