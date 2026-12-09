// QuickExitLink component (React)
//
// A link that leaves the page at once for a safe site, for a person who may be at risk from someone who can see their
// screen. Activating it calls onExit, then replaces the current history entry with href, so Back does not return.
// With shortcut (the default), Shift pressed on its own three times leaves from anywhere on the page.
// The logic is shared/quick-exit.ts. See components/quick-exit-link/AGENTS.md.

import React from "react";
import { quickExit, watchShiftShortcut } from "./quick-exit";

export interface QuickExitLinkProps {
    className?: string;
    /** The safe page to leave for. */
    href: string;
    /** aria-label when the visible text alone is not enough. */
    label?: string;
    /** Leave when Shift is pressed on its own three times in a row. */
    shortcut?: boolean;
    /** Called just before leaving. */
    onExit?: () => void;
    /** The visible text. */
    children?: React.ReactNode;
    [key: string]: unknown;
}

export default function QuickExitLink({
    className = "",
    href,
    label = undefined,
    shortcut = true,
    onExit = undefined,
    children,
    ...restProps
}: QuickExitLinkProps) {
    const latest = React.useRef({ href, onExit });
    latest.current = { href, onExit };
    const leave = React.useCallback(
        () => quickExit(latest.current.href, latest.current.onExit),
        [],
    );
    React.useEffect(() => {
        if (!shortcut) return;
        const watched = watchShiftShortcut(document, leave);
        return () => watched.destroy();
    }, [shortcut, leave]);

    return (
        <a
            className={`quick-exit-link ${className}`}
            href={href}
            rel="nofollow noreferrer"
            aria-label={label}
            {...restProps}
            onClick={(event) => {
                event.preventDefault();
                leave();
            }}
        >
            {children}
        </a>
    );
}
