// CookieBanner component (React)
//
// A labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons. A choice
// sets decision, reports it, hides the question and shows and focuses the matching confirmation. It stores nothing and
// sets no cookie. See components/cookie-banner/AGENTS.md.

import React from "react";
import { warnMissingName } from "./dev-warning";

export type CookieDecision = "accepted" | "rejected";

export interface CookieBannerProps {
    className?: string;
    /** The region's name. */
    label: string;
    /** The accept button's text. */
    acceptLabel: string;
    /** The reject button's text. */
    rejectLabel: string;
    /** The choice, when controlled. Without it the banner keeps its own. */
    decision?: CookieDecision;
    /** Called when the person chooses. */
    onDecision?: (decision: CookieDecision) => void;
    /** After a choice, a button with this text hides the banner. */
    hideLabel?: string;
    /** The banner is hidden, when controlled. */
    hidden?: boolean;
    /** Called when the hide button is used. */
    onHiddenChange?: (hidden: boolean) => void;
    /** The question. */
    children?: React.ReactNode;
    /** Shown, and focused, after accepting. */
    accepted?: React.ReactNode;
    /** Shown, and focused, after rejecting. */
    rejected?: React.ReactNode;
    [key: string]: unknown;
}

export default function CookieBanner({
    className = "",
    label,
    acceptLabel,
    rejectLabel,
    decision: controlledDecision = undefined,
    onDecision = undefined,
    hideLabel = undefined,
    hidden: controlledHidden = undefined,
    onHiddenChange = undefined,
    children,
    accepted = undefined,
    rejected = undefined,
    ...restProps
}: CookieBannerProps) {
    warnMissingName("CookieBanner", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const [ownDecision, setOwnDecision] = React.useState<CookieDecision | undefined>(undefined);
    const [ownHidden, setOwnHidden] = React.useState(false);
    const decision = controlledDecision ?? ownDecision;
    const hidden = controlledHidden ?? ownHidden;
    const acceptedRef = React.useRef<HTMLDivElement>(null);
    const rejectedRef = React.useRef<HTMLDivElement>(null);
    const focusNext = React.useRef<CookieDecision | undefined>(undefined);

    React.useEffect(() => {
        if (!focusNext.current || focusNext.current !== decision) return;
        (decision === "accepted" ? acceptedRef : rejectedRef).current?.focus();
        focusNext.current = undefined;
    }, [decision]);

    function choose(next: CookieDecision): void {
        focusNext.current = next;
        setOwnDecision(next);
        onDecision?.(next);
    }

    return (
        <section
            className={`cookie-banner ${className}`}
            aria-label={label}
            data-decision={decision}
            hidden={hidden}
            {...restProps}
        >
            <div
                className="cookie-banner-question"
                hidden={decision !== undefined}
            >
                {children}
                <div className="cookie-banner-actions">
                    <button
                        type="button"
                        className="cookie-banner-accept"
                        onClick={() => choose("accepted")}
                    >
                        {acceptLabel}
                    </button>
                    <button
                        type="button"
                        className="cookie-banner-reject"
                        onClick={() => choose("rejected")}
                    >
                        {rejectLabel}
                    </button>
                </div>
            </div>
            <div
                ref={acceptedRef}
                className="cookie-banner-accepted"
                tabIndex={-1}
                hidden={decision !== "accepted"}
            >
                {accepted}
            </div>
            <div
                ref={rejectedRef}
                className="cookie-banner-rejected"
                tabIndex={-1}
                hidden={decision !== "rejected"}
            >
                {rejected}
            </div>
            {hideLabel ? (
                <button
                    type="button"
                    className="cookie-banner-hide"
                    hidden={decision === undefined}
                    onClick={() => {
                        setOwnHidden(true);
                        onHiddenChange?.(true);
                    }}
                >
                    {hideLabel}
                </button>
            ) : null}
        </section>
    );
}
