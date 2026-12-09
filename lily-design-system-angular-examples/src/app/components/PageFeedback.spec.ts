import { describe, expect, test } from "vitest";
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { PageFeedback, type PageFeedbackAnswer } from "./PageFeedback";

@Component({
    standalone: true,
    imports: [PageFeedback],
    template: `<lily-page-feedback label="Page feedback" yesLabel="Yes" noLabel="No" className="extra" [(answer)]="answer">
        <p>Is this page useful?</p>
        <p yesResponse>Thanks.</p>
        <p noResponse>What was wrong?</p>
    </lily-page-feedback>`,
})
class Host {
    answer: PageFeedbackAnswer | undefined = undefined;
}

function make(set: Partial<Host> = {}) {
    const fixture = TestBed.createComponent(Host);
    Object.assign(fixture.componentInstance, set);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const text = (t: string) => [...root.querySelectorAll("p")].find((p) => p.textContent === t)!;
    const shown = (el: Element) => !el.closest("[hidden]");
    const button = (name: string) =>
        [...root.querySelectorAll("button")].find((b) => b.textContent!.trim() === name)!;
    return { fixture, root, text, shown, button };
}

describe("PageFeedback", () => {
    test("is a region named by its label, with yes and no buttons and nothing answered", () => {
        const { root, text, shown, button } = make();
        const section = root.querySelector("section")!;
        expect(section.className).toContain("page-feedback");
        expect(section.classList.contains("extra")).toBe(true);
        expect(section.getAttribute("aria-label")).toBe("Page feedback");
        expect(section.hasAttribute("data-answer")).toBe(false);
        expect(button("Yes").getAttribute("type")).toBe("button");
        expect(shown(text("Is this page useful?"))).toBe(true);
        expect(shown(text("Thanks."))).toBe(false);
    });

    for (const [name, answer, message] of [
        ["Yes", "yes", "Thanks."],
        ["No", "no", "What was wrong?"],
    ] as const) {
        test(`answering "${name}" records ${answer}, then shows and focuses its response`, () => {
            const { fixture, root, text, shown, button } = make();
            button(name).click();
            fixture.detectChanges();
            expect(fixture.componentInstance.answer).toBe(answer);
            expect(root.querySelector("section")!.getAttribute("data-answer")).toBe(answer);
            expect(shown(text("Is this page useful?"))).toBe(false);
            expect(shown(text(message))).toBe(true);
            expect(document.activeElement).toBe(
                root.querySelector(`.page-feedback-${answer}-response`),
            );
        });
    }

    test("an answer given from outside shows its response", () => {
        const { text, shown } = make({ answer: "no" });
        expect(shown(text("What was wrong?"))).toBe(true);
    });
});
