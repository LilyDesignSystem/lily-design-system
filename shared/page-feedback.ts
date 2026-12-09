// Page feedback: the behaviour of a server-rendered `page-feedback` (HTML, Nunjucks, Alpine), shared by
// bin/sync-shared-modules. The framework catalogs render the same markup from their own state.
//
// The markup: a <section class="page-feedback"> holding .page-feedback-question (with .page-feedback-yes and
// .page-feedback-no buttons), and .page-feedback-yes-response and .page-feedback-no-response (tabindex="-1"). An
// answer sets data-answer, hides the question, shows and focuses the matching response and dispatches a bubbling
// `answer` event (detail: "yes" or "no"). It sends nothing.

export type PageFeedbackAnswer = "yes" | "no";

/** Show the state for `answer` (or the question, for none). */
export function showAnswer(section: HTMLElement, answer: PageFeedbackAnswer | undefined): void {
    if (answer) section.setAttribute("data-answer", answer);
    else section.removeAttribute("data-answer");
    const toggle = (name: string, hidden: boolean) => {
        const el = section.querySelector<HTMLElement>(`.page-feedback-${name}`);
        if (el) el.hidden = hidden;
    };
    toggle("question", answer !== undefined);
    toggle("yes-response", answer !== "yes");
    toggle("no-response", answer !== "no");
}

/**
 * Wire one section. `onAnswer` is called with the answer, before the `answer` event. `destroy()` (or `dispose()`)
 * removes the listener.
 */
export function attach(
    section: HTMLElement,
    options: { onAnswer?: (answer: PageFeedbackAnswer) => void } = {},
): { destroy(): void; dispose(): void } {
    const initial = section.getAttribute("data-answer");
    showAnswer(section, initial === "yes" || initial === "no" ? initial : undefined);
    const onClick = (event: Event) => {
        const button = (event.target as Element).closest("button");
        if (!button) return;
        const answer: PageFeedbackAnswer | undefined = button.classList.contains(
            "page-feedback-yes",
        )
            ? "yes"
            : button.classList.contains("page-feedback-no")
              ? "no"
              : undefined;
        if (!answer) return;
        showAnswer(section, answer);
        options.onAnswer?.(answer);
        section.dispatchEvent(new CustomEvent("answer", { bubbles: true, detail: answer }));
        section.querySelector<HTMLElement>(`.page-feedback-${answer}-response`)?.focus();
    };
    section.addEventListener("click", onClick);
    const destroy = () => section.removeEventListener("click", onClick);
    return { destroy, dispose: destroy };
}

/** Wire every `.page-feedback` under `root`. */
export function autoInit(root: ParentNode = document): { destroy(): void; dispose(): void }[] {
    return Array.from(root.querySelectorAll<HTMLElement>(".page-feedback"), (section) =>
        attach(section),
    );
}
