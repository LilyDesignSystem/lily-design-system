import React from "react";
import { warnMissingName } from "./dev-warning";
import { revealWhenCompact } from "./tooltip-trigger";

export interface RailLinkProps {
    className?: string;
    /** Where the link goes. */
    href: string;
    /** The destination's full name. */
    label: string;
    /** Short text shown as the icon when there is no icon. Decorative. */
    initials?: string;
    /** This is the current page. */
    current?: boolean;
    /** Icon. Decorative. */
    icon?: React.ReactNode;
    [key: string]: unknown;
}

export default function RailLink({
    className = "",
    href,
    label,
    initials = undefined,
    current = false,
    icon = undefined,
    ...restProps
}: RailLinkProps) {
    warnMissingName("RailLink", label);
    const link = React.useRef<HTMLAnchorElement>(null);
    const tip = React.useRef<HTMLDivElement>(null);
    React.useEffect(() => {
        if (!link.current || !tip.current) return;
        const wired = revealWhenCompact(link.current, tip.current);
        return () => wired.destroy();
    }, []);

    return (
        <>
            <a
                ref={link}
                className={`rail-link ${className}`}
                href={href}
                aria-current={current ? "page" : undefined}
                {...restProps}
            >
                <span
                    className="rail-link-icon"
                    aria-hidden="true"
                >
                    {icon ?? initials}
                </span>
                <span className="rail-link-label">{label}</span>
            </a>
            <div
                ref={tip}
                className="tooltip rail-link-tooltip"
                popover="manual"
                aria-hidden="true"
            >
                {label}
            </div>
        </>
    );
}
