// CookieBanner — a labelled region that asks for consent to non-essential cookies, with accept and reject as equal
// buttons. A choice sets the `decision` attribute, dispatches `decision` (detail: "accepted" or "rejected"), hides the
// question and shows and focuses the matching confirmation. It stores nothing and sets no cookie.
//
// Attributes:
//   label, accept-label, reject-label — required.
//   decision   — "accepted" or "rejected"; set it and the banner shows that confirmation.
//   hide-label — optional. After a choice, a button with this text hides the banner.
// Children: the question; a child with the `accepted` attribute and one with `rejected` are the confirmations.
// Properties: onDecision — optional, called with the choice.

import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

export type CookieDecision = "accepted" | "rejected";

const HANDLED: ReadonlySet<string> = new Set([
    "label",
    "accept-label",
    "reject-label",
    "decision",
    "hide-label",
    "hidden",
]);

export class CookieBanner extends HTMLElement {
    static get observedAttributes(): string[] {
        return [
            "class",
            "label",
            "accept-label",
            "reject-label",
            "decision",
            "hide-label",
            "hidden",
        ];
    }

    onDecision: ((decision: CookieDecision) => void) | undefined;

    connectedCallback(): void {
        if (this.querySelector(":scope > section.cookie-banner")) return this.#sync();
        const section = document.createElement("section");
        passThroughAttributes(this, section, HANDLED);
        const question = document.createElement("div");
        question.className = "cookie-banner-question";
        const accepted = document.createElement("div");
        accepted.className = "cookie-banner-accepted";
        accepted.tabIndex = -1;
        const rejected = document.createElement("div");
        rejected.className = "cookie-banner-rejected";
        rejected.tabIndex = -1;
        for (const child of [...this.childNodes]) {
            if (child instanceof Element && child.hasAttribute("accepted")) accepted.append(child);
            else if (child instanceof Element && child.hasAttribute("rejected"))
                rejected.append(child);
            else question.append(child);
        }
        const actions = document.createElement("div");
        actions.className = "cookie-banner-actions";
        for (const [kind, decision] of [
            ["accept", "accepted"],
            ["reject", "rejected"],
        ] as const) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = `cookie-banner-${kind}`;
            button.addEventListener("click", () => this.#choose(decision));
            actions.append(button);
        }
        question.append(actions);
        const hide = document.createElement("button");
        hide.type = "button";
        hide.className = "cookie-banner-hide";
        hide.addEventListener("click", () => this.setAttribute("hidden", ""));
        section.append(question, accepted, rejected, hide);
        this.append(section);
        this.#sync();
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #choose(decision: CookieDecision): void {
        this.setAttribute("decision", decision);
        this.onDecision?.(decision);
        this.dispatchEvent(new CustomEvent("decision", { bubbles: true, detail: decision }));
        this.querySelector<HTMLElement>(`:scope > section > .cookie-banner-${decision}`)?.focus();
    }

    #sync(): void {
        const section = this.querySelector<HTMLElement>(":scope > section");
        if (!section) return;
        section.className = rootClassName(this, "cookie-banner");
        section.setAttribute("aria-label", this.getAttribute("label") ?? "");
        const decision = this.getAttribute("decision");
        const known = decision === "accepted" || decision === "rejected" ? decision : null;
        if (known) section.setAttribute("data-decision", known);
        else section.removeAttribute("data-decision");
        section.hidden = this.hasAttribute("hidden");
        const part = (name: string) =>
            section.querySelector<HTMLElement>(
                `:scope > .cookie-banner-${name}, :scope .cookie-banner-${name}`,
            )!;
        part("question").hidden = known !== null;
        part("accepted").hidden = known !== "accepted";
        part("rejected").hidden = known !== "rejected";
        part("accept").textContent = this.getAttribute("accept-label") ?? "";
        part("reject").textContent = this.getAttribute("reject-label") ?? "";
        const hide = part("hide");
        const hideLabel = this.getAttribute("hide-label");
        hide.textContent = hideLabel ?? "";
        hide.hidden = !hideLabel || known === null;
    }
}
