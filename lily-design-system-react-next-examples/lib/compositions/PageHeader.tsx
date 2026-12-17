// PageHeader: a composition, not a catalog component (tasks.md P96-T13, ported from the SvelteKit examples in
// P96-T42). Header, with named places for a heading, a summary, a primary action, secondary actions and notices.
//
// - The heading is yours and native: an <h1> for the page, or SectionHeading (levels 2 to 6) for a part of it. The
//   composition renders no heading of its own, so a page has exactly the one heading it writes.
// - Source order is heading, summary, primary, secondary, notices at every width. Narrow, the parts stack and the
//   actions stretch; wider, the actions sit beside the heading and wrap (a container query in
//   assets/css/admin-layouts.css). Nothing is rendered twice or moved, so each action is one tab stop at every width.
// - Every word comes from the caller; the optional label names the header (aria-label) when a page has several.

import type { ReactNode } from "react";
import Header from "@lily/Header";
import "@/assets/css/admin-layouts.css";

export default function PageHeader({
    className = "",
    label,
    heading,
    summary,
    primary,
    secondary,
    notices,
    ...restProps
}: {
    className?: string;
    /** An accessible name for the header, when a page has more than one. */
    label?: string;
    /** The page's heading: a native <h1>, or SectionHeading for a subsection. */
    heading: ReactNode;
    /** A line or two about the page, below the heading. */
    summary?: ReactNode;
    /** The one main action. */
    primary?: ReactNode;
    /** The other actions, in the order they are read. */
    secondary?: ReactNode;
    /** Notices about the whole page, such as "Not published". */
    notices?: ReactNode;
    [key: string]: unknown;
}) {
    return (
        <Header
            className={`page-header ${className}`}
            label={label}
            {...restProps}
        >
            <div className="header-layout">
                <div className="header-text">
                    {heading}
                    {summary && <div className="header-summary">{summary}</div>}
                </div>
                {(primary || secondary) && (
                    <div className="header-actions">
                        {primary && <div className="header-primary">{primary}</div>}
                        {secondary && <div className="header-secondary">{secondary}</div>}
                    </div>
                )}
                {notices && <div className="header-notices">{notices}</div>}
            </div>
        </Header>
    );
}
