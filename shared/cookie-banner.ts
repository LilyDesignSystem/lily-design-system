// Cookie banner: the behaviour of a server-rendered `cookie-banner` (HTML, Nunjucks, Alpine), shared by
// bin/sync-shared-modules. The framework catalogs render the same markup from their own state.
//
// The markup: a <section class="cookie-banner"> holding .cookie-banner-question (with .cookie-banner-accept and
// .cookie-banner-reject buttons), .cookie-banner-accepted and .cookie-banner-rejected (tabindex="-1"), and an
// optional .cookie-banner-hide button. A choice sets data-decision, hides the question, shows and focuses the matching
// confirmation and dispatches a bubbling `decision` event (detail: "accepted" or "rejected"). It stores nothing.

export type CookieDecision = "accepted" | "rejected";

const isDecision = (value: string | null | undefined): value is CookieDecision =>
    value === "accepted" || value === "rejected";

/** Show the state for `decision` (or the question, for none). */
export function showDecision(section: HTMLElement, decision: CookieDecision | undefined): void {
    if (decision) section.setAttribute("data-decision", decision);
    else section.removeAttribute("data-decision");
    const part = (name: string) => section.querySelector<HTMLElement>(`.cookie-banner-${name}`);
    const toggle = (name: string, hidden: boolean) => {
        const el = part(name);
        if (el) el.hidden = hidden;
    };
    toggle("question", decision !== undefined);
    toggle("accepted", decision !== "accepted");
    toggle("rejected", decision !== "rejected");
    toggle("hide", decision === undefined);
}

/**
 * Wire one banner. `onDecision` is called with the choice, before the `decision` event. `destroy()` (or
 * `dispose()`) removes the listener.
 */
export function attach(
    section: HTMLElement,
    options: { onDecision?: (decision: CookieDecision) => void } = {},
): { destroy(): void; dispose(): void } {
    const initial = section.getAttribute("data-decision");
    showDecision(section, isDecision(initial) ? initial : undefined);
    const onClick = (event: Event) => {
        const button = (event.target as Element).closest("button");
        if (!button) return;
        if (button.classList.contains("cookie-banner-hide")) {
            section.hidden = true;
            return;
        }
        const decision: CookieDecision | undefined = button.classList.contains(
            "cookie-banner-accept",
        )
            ? "accepted"
            : button.classList.contains("cookie-banner-reject")
              ? "rejected"
              : undefined;
        if (!decision) return;
        showDecision(section, decision);
        options.onDecision?.(decision);
        section.dispatchEvent(new CustomEvent("decision", { bubbles: true, detail: decision }));
        section.querySelector<HTMLElement>(`.cookie-banner-${decision}`)?.focus();
    };
    section.addEventListener("click", onClick);
    const destroy = () => section.removeEventListener("click", onClick);
    return { destroy, dispose: destroy };
}

/** Wire every `.cookie-banner` under `root`. */
export function autoInit(root: ParentNode = document): { destroy(): void; dispose(): void }[] {
    return Array.from(root.querySelectorAll<HTMLElement>(".cookie-banner"), (section) =>
        attach(section),
    );
}
