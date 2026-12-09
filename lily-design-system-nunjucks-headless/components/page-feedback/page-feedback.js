// Generated from shared/page-feedback.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// Page feedback: the behaviour of a server-rendered `page-feedback` (HTML, Nunjucks, Alpine), shared by
// bin/sync-shared-modules. The framework catalogs render the same markup from their own state.
//
// The markup: a <section class="page-feedback"> holding .page-feedback-question (with .page-feedback-yes and
// .page-feedback-no buttons), and .page-feedback-yes-response and .page-feedback-no-response (tabindex="-1"). An
// answer sets data-answer, hides the question, shows and focuses the matching response and dispatches a bubbling
// `answer` event (detail: "yes" or "no"). It sends nothing.

/** Show the state for `answer` (or the question, for none). */
export function showAnswer(section             , answer                                )       {
    if (answer) section.setAttribute("data-answer", answer);
    else section.removeAttribute("data-answer");
    const toggle = (name        , hidden         ) => {
        const el = section.querySelector             (`.page-feedback-${name}`);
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
    section             ,
    options                                                      = {},
)                                       {
    const initial = section.getAttribute("data-answer");
    showAnswer(section, initial === "yes" || initial === "no" ? initial : undefined);
    const onClick = (event       ) => {
        const button = (event.target           ).closest("button");
        if (!button) return;
        const answer                                 = button.classList.contains(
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
        section.querySelector             (`.page-feedback-${answer}-response`)?.focus();
    };
    section.addEventListener("click", onClick);
    const destroy = () => section.removeEventListener("click", onClick);
    return { destroy, dispose: destroy };
}

/** Wire every `.page-feedback` under `root`. */
export function autoInit(root             = document)                                         {
    return Array.from(root.querySelectorAll             (".page-feedback"), (section) =>
        attach(section),
    );
}
