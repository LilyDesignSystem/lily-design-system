// QuickExitLink component (Solid)
//
// A link that leaves the page at once for a safe site, for a person who may be at risk from someone who can see their
// screen. Activating it calls onExit, then replaces the current history entry with href, so Back does not return.
// With shortcut (the default), Shift pressed on its own three times leaves from anywhere on the page.
// The logic is shared/quick-exit.ts. See components/quick-exit-link/AGENTS.md.

import type { JSX } from "@solidjs/web";
import { createEffect, omit } from "solid-js";
import { followed } from "./followed";
import { withDefaults } from "./defaults";
import { quickExit, watchShiftShortcut } from "./quick-exit";

export interface QuickExitLinkProps {
    class?: string;
    /** The safe page to leave for. */
    href: string;
    /** aria-label when the visible text alone is not enough. */
    label?: string;
    /** Leave when Shift is pressed on its own three times in a row. */
    shortcut?: boolean;
    /** Called just before leaving. */
    onExit?: () => void;
    /** The visible text. */
    children?: JSX.Element;
    [key: string]: unknown;
}

export default function QuickExitLink(props: QuickExitLinkProps) {
    const p = withDefaults({ class: "" as const, shortcut: true }, props);
    const restProps = omit(p, "class", "href", "label", "shortcut", "onExit", "children");
    const leave = () => quickExit(p.href, p.onExit);
    createEffect(
        followed(() => p.shortcut),
        (on) => {
            if (!on) return;
            const watched = watchShiftShortcut(document, leave);
            return () => watched.destroy();
        },
    );
    return (
        <a
            class={`quick-exit-link ${p.class}`}
            href={p.href}
            rel="nofollow noreferrer"
            aria-label={p.label}
            {...restProps}
            onClick={(event: MouseEvent) => {
                event.preventDefault();
                leave();
            }}
        >
            {p.children}
        </a>
    );
}
