// TransferList component
//
// A dual list box for moving items between two lists. The component is a
// `role="group"` container with two `<section>` regions (source and target)
// and an optional actions slot between them. The consumer supplies the
// actual list contents and the move-buttons.
//
// Props:
//   className    — string, optional. CSS class name.
//   label        — string, REQUIRED. aria-label for the group.
//   sourceLabel  — string, REQUIRED. aria-label for the source section.
//   targetLabel  — string, REQUIRED. aria-label for the target section.
//   source       — ReactNode, REQUIRED. Source list content.
//   target       — ReactNode, REQUIRED. Target list content.
//   actions      — ReactNode, optional. Action buttons between the two lists.
//   ...restProps — additional HTML attributes spread onto the root <div>.
//
// Syntax:
//   <TransferList
//     label="Permissions"
//     sourceLabel="Available"
//     targetLabel="Selected"
//     source={<Listbox>…</Listbox>}
//     target={<Listbox>…</Listbox>}
//     actions={
//       <>
//         <button onClick={moveRight}>→</button>
//         <button onClick={moveLeft}>←</button>
//       </>
//     }
//   />
//
// Accessibility:
//   - role="group" on the root container
//   - Each list region is a <section> with its own aria-label
//
// Internationalization:
//   - All user-facing strings are consumer-supplied.
//
// Claude rules:
//   - Headless: no CSS, no styles
//   - Required string and ReactNode props are non-optional in the interface
//   - Source/target/actions are named slots (NOT children)
//
// References:
//   - Ant Design Transfer: https://ant.design/components/transfer

import React, { useEffect, useRef } from "react";

// Focus after a move (tasks.md P75-T6). A consumer's move button marked data-transfer-to="target" or "source" keeps focus
// while it still has work. When the move leaves it disabled, aria-disabled or gone, focus would fall to the page, so it
// follows the items into that list: its listbox, else its first focusable element.
function followMove(root: HTMLElement, event: Event): void {
    const button = (event.target as Element | null)?.closest?.(
        "[data-transfer-to]",
    ) as HTMLElement | null;
    if (!button || !root.contains(button)) return;
    const side = button.getAttribute("data-transfer-to") === "source" ? "source" : "target";
    setTimeout(() => {
        const done =
            !button.isConnected ||
            (button as HTMLButtonElement).disabled ||
            button.getAttribute("aria-disabled") === "true";
        if (!done) return;
        const active = document.activeElement;
        if (active && active !== document.body && active !== button && root.contains(active))
            return;
        const list = root.querySelector(`.transfer-list-${side}`);
        const next = list?.querySelector<HTMLElement>(
            '[role="listbox"], [tabindex="0"], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]',
        );
        next?.focus();
    }, 0);
}

export interface TransferListProps {
    className?: string;
    /** aria-label for the group (required) */
    label: string;
    /** aria-label for the source section (required) */
    sourceLabel: string;
    /** aria-label for the target section (required) */
    targetLabel: string;
    /** Source list content (required) */
    source: React.ReactNode;
    /** Target list content (required) */
    target: React.ReactNode;
    /** Action buttons between the two lists (optional) */
    actions?: React.ReactNode;
    [key: string]: unknown;
}

export default function TransferList({
    className = "",
    label,
    sourceLabel,
    targetLabel,
    source,
    target,
    actions = undefined,
    ...restProps
}: TransferListProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const onClick = (event: Event) => followMove(root, event);
        root.addEventListener("click", onClick);
        return () => root.removeEventListener("click", onClick);
    }, []);
    return (
        <div
            ref={rootRef}
            className={`transfer-list ${className}`}
            role="group"
            aria-label={label}
            {...restProps}
        >
            <section
                className="transfer-list-source"
                aria-label={sourceLabel}
            >
                {source}
            </section>
            {actions !== undefined && actions !== null ? (
                <div className="transfer-list-actions">{actions}</div>
            ) : null}
            <section
                className="transfer-list-target"
                aria-label={targetLabel}
            >
                {target}
            </section>
        </div>
    );
}
