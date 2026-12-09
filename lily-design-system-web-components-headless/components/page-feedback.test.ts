import { afterEach, describe, expect, test, vi } from "vitest";

import { PageFeedback } from "./page-feedback.js";

if (!customElements.get("lily-page-feedback")) {
    customElements.define("lily-page-feedback", PageFeedback);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function make(attrs = "") {
    document.body.innerHTML = `<lily-page-feedback class="extra" label="Page feedback" yes-label="Yes" no-label="No" ${attrs}><p>Is this page useful?</p><p yes-response>Thanks.</p><p no-response>What was wrong?</p></lily-page-feedback>`;
    const host = document.querySelector<PageFeedback>("lily-page-feedback")!;
    const text = (t: string) =>
        [...document.querySelectorAll("p")].find((p) => p.textContent === t)!;
    const button = (name: string) =>
        [...document.querySelectorAll("button")].find((b) => b.textContent === name)!;
    return { host, text, button, section: document.querySelector("section")! };
}
const shown = (el: Element) => !el.closest("[hidden]");

describe("PageFeedback", () => {
    test("is a region named by its label, with yes and no buttons and nothing answered", () => {
        const { section, text, button } = make('data-x="1"');
        expect(section.className).toBe("page-feedback extra");
        expect(section.getAttribute("aria-label")).toBe("Page feedback");
        expect(section.getAttribute("data-x")).toBe("1");
        expect(section.hasAttribute("data-answer")).toBe(false);
        expect(button("Yes").type).toBe("button");
        expect(button("No").type).toBe("button");
        expect(shown(text("Is this page useful?"))).toBe(true);
        expect(shown(text("Thanks."))).toBe(false);
    });

    for (const [name, answer, message] of [
        ["Yes", "yes", "Thanks."],
        ["No", "no", "What was wrong?"],
    ] as const) {
        test(`answering "${name}" records ${answer}, then shows and focuses its response`, () => {
            const { host, section, text, button } = make();
            const onAnswer = vi.fn();
            const event = vi.fn();
            host.onAnswer = onAnswer;
            host.addEventListener("answer", (e) => event((e as CustomEvent).detail));
            button(name).click();
            expect(onAnswer).toHaveBeenCalledWith(answer);
            expect(event).toHaveBeenCalledWith(answer);
            expect(section.getAttribute("data-answer")).toBe(answer);
            expect(shown(text("Is this page useful?"))).toBe(false);
            expect(shown(text(message))).toBe(true);
            expect(document.activeElement).toBe(
                section.querySelector(`.page-feedback-${answer}-response`),
            );
        });
    }

    test("an answer given from outside shows its response; an unknown one shows the question", () => {
        const { host, text } = make('answer="no"');
        expect(shown(text("What was wrong?"))).toBe(true);
        host.setAttribute("answer", "maybe");
        expect(shown(text("Is this page useful?"))).toBe(true);
    });

    test("reconnecting keeps one section; an attribute change before connecting does nothing", () => {
        const { host } = make();
        document.body.append(host);
        expect(host.querySelectorAll("section")).toHaveLength(1);
        expect(() =>
            document.createElement("lily-page-feedback").setAttribute("label", "x"),
        ).not.toThrow();
    });
});
