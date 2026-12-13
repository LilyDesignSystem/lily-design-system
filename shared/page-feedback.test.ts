// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";

import { attach, autoInit, showAnswer } from "./page-feedback";

const markup = (attrs = "") => `<section class="page-feedback" aria-label="Page feedback" ${attrs}>
  <div class="page-feedback-question"><p>Is this page useful?</p><button type="button" class="other">Report a problem</button>
    <div class="page-feedback-actions"><button type="button" class="page-feedback-yes">Yes</button><button type="button" class="page-feedback-no">No</button></div>
  </div>
  <div class="page-feedback-yes-response" tabindex="-1">Thanks</div>
  <div class="page-feedback-no-response" tabindex="-1">What was wrong?</div>
</section>`;

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

afterEach(() => {
    document.body.innerHTML = "";
});

describe("attach", () => {
    test("starts on the question", () => {
        document.body.innerHTML = markup();
        attach($(".page-feedback"));
        expect($(".page-feedback-question").hidden).toBe(false);
        expect($(".page-feedback-yes-response").hidden).toBe(true);
        expect($(".page-feedback-no-response").hidden).toBe(true);
    });

    for (const answer of ["yes", "no"] as const) {
        test(`${answer} records it, reports it, and shows and focuses its response`, () => {
            document.body.innerHTML = markup();
            const order: string[] = [];
            const section = $(".page-feedback");
            attach(section, { onAnswer: (a) => order.push("onAnswer " + a) });
            document.body.addEventListener("answer", (e) =>
                order.push("event " + (e as CustomEvent).detail),
            );
            $(`.page-feedback-${answer}`).click();
            expect(order).toEqual([`onAnswer ${answer}`, `event ${answer}`]);
            expect(section.getAttribute("data-answer")).toBe(answer);
            expect($(".page-feedback-question").hidden).toBe(true);
            expect(document.activeElement).toBe($(`.page-feedback-${answer}-response`));
        });
    }

    test("a server-rendered answer shows its response; an unknown one shows the question", () => {
        document.body.innerHTML = markup('data-answer="no"');
        attach($(".page-feedback"));
        expect($(".page-feedback-no-response").hidden).toBe(false);
        document.body.innerHTML = markup('data-answer="maybe"');
        attach($(".page-feedback"));
        expect($(".page-feedback-question").hidden).toBe(false);
    });

    test("other clicks do nothing; destroy stops it; missing parts are skipped", () => {
        document.body.innerHTML = markup();
        const section = $(".page-feedback");
        const onAnswer = vi.fn();
        const wired = attach(section, { onAnswer });
        $(".other").click();
        $(".page-feedback-actions").click();
        expect(onAnswer).not.toHaveBeenCalled();
        wired.dispose();
        $(".page-feedback-yes").click();
        expect(onAnswer).not.toHaveBeenCalled();
        $(".page-feedback-yes-response").remove();
        showAnswer(section, undefined);
        expect(section.hasAttribute("data-answer")).toBe(false);
    });
});

describe("autoInit", () => {
    test("wires every section under the root, the document by default", () => {
        document.body.innerHTML = markup() + markup();
        expect(autoInit()).toHaveLength(2);
        expect(autoInit(document.body)).toHaveLength(2);
    });
});
