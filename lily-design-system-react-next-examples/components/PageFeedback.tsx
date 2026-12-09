// PageFeedback component (React)
//
// a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up. Answering sets answer, reports it, hides the question and shows and focuses the matching response. It
// sends nothing. See components/page-feedback/AGENTS.md.

import React from "react";
import { warnMissingName } from "./dev-warning";

export type PageFeedbackAnswer = "yes" | "no";

export interface PageFeedbackProps {
    className?: string;
    /** The region's name. */
    label: string;
    /** The yes button's text. */
    yesLabel: string;
    /** The no button's text. */
    noLabel: string;
    /** The answer, when controlled. Without it the component keeps its own. */
    answer?: PageFeedbackAnswer;
    /** Called with the answer. */
    onAnswer?: (answer: PageFeedbackAnswer) => void;
    /** The question. */
    children?: React.ReactNode;
    /** Shown, and focused, after "yes". */
    yesResponse?: React.ReactNode;
    /** Shown, and focused, after "no". */
    noResponse?: React.ReactNode;
    [key: string]: unknown;
}

export default function PageFeedback({
    className = "",
    label,
    yesLabel,
    noLabel,
    answer: controlledAnswer = undefined,
    onAnswer = undefined,
    children,
    yesResponse = undefined,
    noResponse = undefined,
    ...restProps
}: PageFeedbackProps) {
    warnMissingName("PageFeedback", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const [ownAnswer, setOwnAnswer] = React.useState<PageFeedbackAnswer | undefined>(undefined);
    const answer = controlledAnswer ?? ownAnswer;
    const yesRef = React.useRef<HTMLDivElement>(null);
    const noRef = React.useRef<HTMLDivElement>(null);
    const focusNext = React.useRef<PageFeedbackAnswer | undefined>(undefined);

    React.useEffect(() => {
        if (!focusNext.current || focusNext.current !== answer) return;
        (answer === "yes" ? yesRef : noRef).current?.focus();
        focusNext.current = undefined;
    }, [answer]);

    function choose(next: PageFeedbackAnswer): void {
        focusNext.current = next;
        setOwnAnswer(next);
        onAnswer?.(next);
    }

    return (
        <section
            className={`page-feedback ${className}`}
            aria-label={label}
            data-answer={answer}
            {...restProps}
        >
            <div
                className="page-feedback-question"
                hidden={answer !== undefined}
            >
                {children}
                <div className="page-feedback-actions">
                    <button
                        type="button"
                        className="page-feedback-yes"
                        onClick={() => choose("yes")}
                    >
                        {yesLabel}
                    </button>
                    <button
                        type="button"
                        className="page-feedback-no"
                        onClick={() => choose("no")}
                    >
                        {noLabel}
                    </button>
                </div>
            </div>
            <div
                ref={yesRef}
                className="page-feedback-yes-response"
                tabIndex={-1}
                hidden={answer !== "yes"}
            >
                {yesResponse}
            </div>
            <div
                ref={noRef}
                className="page-feedback-no-response"
                tabIndex={-1}
                hidden={answer !== "no"}
            >
                {noResponse}
            </div>
        </section>
    );
}
