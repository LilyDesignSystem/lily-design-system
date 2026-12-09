// PageFeedback component (Solid)
//
// a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up. Answering sets answer, reports it, hides the question and shows and focuses the matching response. It
// sends nothing. See components/page-feedback/AGENTS.md.

import type { JSX } from "@solidjs/web";
import { createSignal, omit } from "solid-js";
import { withDefaults } from "./defaults";
import { warnMissingName } from "./dev-warning";

export type PageFeedbackAnswer = "yes" | "no";

export interface PageFeedbackProps {
    class?: string;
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
    children?: JSX.Element;
    /** Shown, and focused, after "yes". */
    yesResponse?: JSX.Element;
    /** Shown, and focused, after "no". */
    noResponse?: JSX.Element;
    [key: string]: unknown;
}

export default function PageFeedback(props: PageFeedbackProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(
        p,
        "class",
        "label",
        "yesLabel",
        "noLabel",
        "answer",
        "onAnswer",
        "children",
        "yesResponse",
        "noResponse",
    );
    warnMissingName("PageFeedback", p.label, p["aria-label"], p["aria-labelledby"]);
    const [ownAnswer, setOwnAnswer] = createSignal<PageFeedbackAnswer | undefined>(undefined);
    const answer = () => p.answer ?? ownAnswer();
    let yesEl: HTMLDivElement | undefined;
    let noEl: HTMLDivElement | undefined;

    function choose(next: PageFeedbackAnswer): void {
        setOwnAnswer(next);
        p.onAnswer?.(next);
        // The response is shown on the next microtask; focus it then.
        queueMicrotask(() => (next === "yes" ? yesEl : noEl)?.focus());
    }

    return (
        <section
            class={`page-feedback ${p.class}`}
            aria-label={p.label}
            data-answer={answer()}
            {...restProps}
        >
            <div
                class="page-feedback-question"
                hidden={answer() !== undefined}
            >
                {p.children}
                <div class="page-feedback-actions">
                    <button
                        type="button"
                        class="page-feedback-yes"
                        onClick={() => choose("yes")}
                    >
                        {p.yesLabel}
                    </button>
                    <button
                        type="button"
                        class="page-feedback-no"
                        onClick={() => choose("no")}
                    >
                        {p.noLabel}
                    </button>
                </div>
            </div>
            <div
                ref={(el) => (yesEl = el)}
                class="page-feedback-yes-response"
                tabindex={-1}
                hidden={answer() !== "yes"}
            >
                {p.yesResponse}
            </div>
            <div
                ref={(el) => (noEl = el)}
                class="page-feedback-no-response"
                tabindex={-1}
                hidden={answer() !== "no"}
            >
                {p.noResponse}
            </div>
        </section>
    );
}
