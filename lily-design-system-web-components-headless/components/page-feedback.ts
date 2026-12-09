// PageFeedback — a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up.
//
// Attributes: label, yes-label, no-label (required); answer ("yes" or "no") shows that response.
// Children: the question; a child with the `yes-response` attribute and one with `no-response` are the responses.
// Answering sets the `answer` attribute, dispatches `answer` (detail: "yes" or "no"), hides the question and shows
// and focuses the matching response. It sends nothing.
// Properties: onAnswer — optional, called with the answer.

import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

export type PageFeedbackAnswer = "yes" | "no";

const HANDLED: ReadonlySet<string> = new Set(["label", "yes-label", "no-label", "answer"]);

export class PageFeedback extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["class", "label", "yes-label", "no-label", "answer"];
    }

    onAnswer: ((answer: PageFeedbackAnswer) => void) | undefined;

    connectedCallback(): void {
        if (this.querySelector(":scope > section.page-feedback")) return this.#sync();
        const section = document.createElement("section");
        passThroughAttributes(this, section, HANDLED);
        const question = document.createElement("div");
        question.className = "page-feedback-question";
        const responses = { yes: document.createElement("div"), no: document.createElement("div") };
        for (const [name, el] of Object.entries(responses)) {
            el.className = `page-feedback-${name}-response`;
            el.tabIndex = -1;
        }
        for (const child of [...this.childNodes]) {
            if (child instanceof Element && child.hasAttribute("yes-response"))
                responses.yes.append(child);
            else if (child instanceof Element && child.hasAttribute("no-response"))
                responses.no.append(child);
            else question.append(child);
        }
        const actions = document.createElement("div");
        actions.className = "page-feedback-actions";
        for (const name of ["yes", "no"] as const) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = `page-feedback-${name}`;
            button.addEventListener("click", () => this.#choose(name));
            actions.append(button);
        }
        question.append(actions);
        section.append(question, responses.yes, responses.no);
        this.append(section);
        this.#sync();
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #choose(answer: PageFeedbackAnswer): void {
        this.setAttribute("answer", answer);
        this.onAnswer?.(answer);
        this.dispatchEvent(new CustomEvent("answer", { bubbles: true, detail: answer }));
        this.querySelector<HTMLElement>(
            `:scope > section > .page-feedback-${answer}-response`,
        )?.focus();
    }

    #sync(): void {
        const section = this.querySelector<HTMLElement>(":scope > section");
        if (!section) return;
        section.className = rootClassName(this, "page-feedback");
        section.setAttribute("aria-label", this.getAttribute("label") ?? "");
        const raw = this.getAttribute("answer");
        const answer = raw === "yes" || raw === "no" ? raw : null;
        if (answer) section.setAttribute("data-answer", answer);
        else section.removeAttribute("data-answer");
        const part = (name: string) =>
            section.querySelector<HTMLElement>(`.page-feedback-${name}`)!;
        part("question").hidden = answer !== null;
        part("yes-response").hidden = answer !== "yes";
        part("no-response").hidden = answer !== "no";
        part("yes").textContent = this.getAttribute("yes-label") ?? "";
        part("no").textContent = this.getAttribute("no-label") ?? "";
    }
}
