// CookieBanner component (Solid)
//
// A labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons. A choice
// sets decision, reports it, hides the question and shows and focuses the matching confirmation. It stores nothing and
// sets no cookie. See components/cookie-banner/AGENTS.md.

import type { JSX } from "@solidjs/web";
import { createSignal, omit, Show } from "solid-js";
import { withDefaults } from "./defaults";
import { warnMissingName } from "./dev-warning";

export type CookieDecision = "accepted" | "rejected";

export interface CookieBannerProps {
    class?: string;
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
    children?: JSX.Element;
    /** Shown, and focused, after accepting. */
    accepted?: JSX.Element;
    /** Shown, and focused, after rejecting. */
    rejected?: JSX.Element;
    [key: string]: unknown;
}

export default function CookieBanner(props: CookieBannerProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(
        p,
        "class",
        "label",
        "acceptLabel",
        "rejectLabel",
        "decision",
        "onDecision",
        "hideLabel",
        "hidden",
        "onHiddenChange",
        "children",
        "accepted",
        "rejected",
    );
    warnMissingName("CookieBanner", p.label, p["aria-label"], p["aria-labelledby"]);
    const [ownDecision, setOwnDecision] = createSignal<CookieDecision | undefined>(undefined);
    const [ownHidden, setOwnHidden] = createSignal(false);
    const decision = () => p.decision ?? ownDecision();
    const hidden = () => p.hidden ?? ownHidden();
    let acceptedEl: HTMLDivElement | undefined;
    let rejectedEl: HTMLDivElement | undefined;

    function choose(next: CookieDecision): void {
        setOwnDecision(next);
        p.onDecision?.(next);
        // The confirmation is shown on the next microtask; focus it then.
        queueMicrotask(() => (next === "accepted" ? acceptedEl : rejectedEl)?.focus());
    }

    return (
        <section
            class={`cookie-banner ${p.class}`}
            aria-label={p.label}
            data-decision={decision()}
            hidden={hidden()}
            {...restProps}
        >
            <div
                class="cookie-banner-question"
                hidden={decision() !== undefined}
            >
                {p.children}
                <div class="cookie-banner-actions">
                    <button
                        type="button"
                        class="cookie-banner-accept"
                        onClick={() => choose("accepted")}
                    >
                        {p.acceptLabel}
                    </button>
                    <button
                        type="button"
                        class="cookie-banner-reject"
                        onClick={() => choose("rejected")}
                    >
                        {p.rejectLabel}
                    </button>
                </div>
            </div>
            <div
                ref={(el) => (acceptedEl = el)}
                class="cookie-banner-accepted"
                tabindex={-1}
                hidden={decision() !== "accepted"}
            >
                {p.accepted}
            </div>
            <div
                ref={(el) => (rejectedEl = el)}
                class="cookie-banner-rejected"
                tabindex={-1}
                hidden={decision() !== "rejected"}
            >
                {p.rejected}
            </div>
            <Show when={p.hideLabel}>
                <button
                    type="button"
                    class="cookie-banner-hide"
                    hidden={decision() === undefined}
                    onClick={() => {
                        setOwnHidden(true);
                        p.onHiddenChange?.(true);
                    }}
                >
                    {p.hideLabel}
                </button>
            </Show>
        </section>
    );
}
