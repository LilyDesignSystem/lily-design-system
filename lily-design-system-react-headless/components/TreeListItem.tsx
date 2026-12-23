// TreeListItem component
//
// One item in a tree navigation list.
//
// Props:
//   className — string, optional. CSS class name.
//   label    — string, optional. Accessible label via aria-label.
//   children — ReactNode, required. Component content.
//   ...restProps — additional HTML attributes spread onto the <li>.
//
// Accessibility:
//   - role='treeitem' on the wrapper
//   - aria-label exposes a screen-reader name when label is provided
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//
// References:
//   - HTML li element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li

import { resolveLabel } from "./resolve-label";
import React from "react";

export interface TreeListItemProps {
    className?: string;
    onKeyDown?: React.KeyboardEventHandler<HTMLLIElement>;
    onClickCapture?: React.MouseEventHandler<HTMLLIElement>;
    /** Optional accessible label set on aria-label. */
    label?: string;
    /** Expanded state (controlled). Leave undefined for a leaf (no aria-expanded). */
    expanded?: boolean;
    /** Called with the new state when ArrowRight/ArrowLeft expands or collapses the item. */
    onExpandedChange?: (expanded: boolean) => void;
    /** Component content. */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function TreeListItem({
    className = "",
    label = undefined,
    expanded = undefined,
    onExpandedChange = undefined,
    children,
    onKeyDown,
    onClickCapture,
    ...restProps
}: TreeListItemProps) {
    const disabled = restProps["aria-disabled"] === true || restProps["aria-disabled"] === "true";
    // ArrowRight/ArrowLeft (WAI-ARIA tree pattern). Only for the focused item itself, not a
    // nested one the event bubbled up from. Swapped in right-to-left layouts.
    function handleKeyDown(event: React.KeyboardEvent<HTMLLIElement>) {
        onKeyDown?.(event);
        const item = event.currentTarget;
        if (
            disabled ||
            event.defaultPrevented ||
            event.target !== item ||
            event.nativeEvent.isComposing ||
            event.nativeEvent.keyCode === 229 ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
        )
            return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        const rtl = item.ownerDocument.defaultView?.getComputedStyle(item).direction === "rtl";
        const open = rtl ? "ArrowLeft" : "ArrowRight";
        const close = rtl ? "ArrowRight" : "ArrowLeft";
        if (event.key === open) {
            if (expanded === false) {
                event.preventDefault();
                onExpandedChange?.(true);
            } else if (expanded === true) {
                const child = Array.from(
                    item.querySelectorAll<HTMLElement>('[role="treeitem"]'),
                ).find(
                    (candidate) =>
                        candidate.parentElement?.closest('[role="treeitem"],[role="tree"]') ===
                            item &&
                        !candidate.closest(
                            '[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"],[disabled]',
                        ),
                );
                if (child) {
                    event.preventDefault();
                    child.focus();
                }
            }
        } else if (event.key === close) {
            if (expanded === true) {
                event.preventDefault();
                onExpandedChange?.(false);
            } else {
                const parent = item.parentElement?.closest<HTMLElement>(
                    '[role="treeitem"],[role="tree"]',
                );
                if (parent?.matches('[role="treeitem"]')) {
                    event.preventDefault();
                    parent.focus();
                }
            }
        }
    }

    return (
        <li
            className={`tree-list-item ${className}`}
            role="treeitem"
            tabIndex={-1}
            aria-expanded={expanded}
            {...restProps}
            aria-label={resolveLabel(label, restProps["aria-label"])}
            onClickCapture={
                disabled
                    ? (event) => {
                          event.preventDefault();
                          event.stopPropagation();
                      }
                    : onClickCapture
            }
            onKeyDown={handleKeyDown}
        >
            {children}
        </li>
    );
}
