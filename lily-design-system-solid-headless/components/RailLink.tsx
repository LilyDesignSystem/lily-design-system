// RailLink component
//
// One native link in a rail-nav, the same element expanded and compact. The theme hides the label visually when the rail
// is compact; it stays the link's name and shows beside the icon on hover and keyboard focus.

import type { JSX } from "@solidjs/web";
import { omit, onSettled } from "solid-js";
import { withDefaults } from "./defaults";
import { warnMissingName } from "./dev-warning";
import { revealWhenCompact } from "./tooltip-trigger";

export interface RailLinkProps {
    class?: string;
    /** Where the link goes. */
    href: string;
    /** The destination's full name. */
    label: string;
    /** Short text shown as the icon when there is no icon. Decorative. */
    initials?: string;
    /** This is the current page. */
    current?: boolean;
    /** Icon. Decorative. */
    icon?: JSX.Element;
    [key: string]: unknown;
}

export default function RailLink(props: RailLinkProps) {
    const p = withDefaults({ class: "" as const, current: false }, props);
    const restProps = omit(p, "class", "href", "label", "initials", "current", "icon");
    warnMissingName("RailLink", p.label);
    let link: HTMLAnchorElement | undefined;
    let tip: HTMLDivElement | undefined;
    onSettled(() => {
        if (!link || !tip) return;
        const wired = revealWhenCompact(link, tip);
        return () => wired.destroy();
    });
    return (
        <>
            <a
                ref={(el) => (link = el)}
                class={`rail-link ${p.class}`}
                href={p.href}
                aria-current={p.current ? "page" : undefined}
                {...restProps}
            >
                <span
                    class="rail-link-icon"
                    aria-hidden="true"
                >
                    {p.icon ?? p.initials}
                </span>
                <span class="rail-link-label">{p.label}</span>
            </a>
            <div
                ref={(el) => (tip = el)}
                class="tooltip rail-link-tooltip"
                popover="manual"
                aria-hidden="true"
            >
                {p.label}
            </div>
        </>
    );
}
