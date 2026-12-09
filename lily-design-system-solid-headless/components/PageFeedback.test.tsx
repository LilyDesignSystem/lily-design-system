import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, test, vi } from "vitest";

import Subject from "./PageFeedback";

afterEach(cleanup);

const shown = (el: Element) => !el.closest("[hidden]");

describe("PageFeedback", () => {
    test("is a region named by its label, with yes and no buttons and nothing answered", () => {
        render(() => (
            <Subject
                label="Page feedback"
                yesLabel="Yes"
                noLabel="No"
                yesResponse={<p>Thanks.</p>}
                noResponse={<p>What was wrong?</p>}
                class="extra"
            >
                <p>Is this page useful?</p>
            </Subject>
        ));
        const region = screen.getByRole("region", { name: "Page feedback" });
        expect(region.tagName).toBe("SECTION");
        expect(region.className).toContain("page-feedback");
        expect(region.className).toContain("extra");
        expect(region.hasAttribute("data-answer")).toBe(false);
        expect(screen.getByRole("button", { name: "Yes" }).getAttribute("type")).toBe("button");
        expect(screen.getByRole("button", { name: "No" }).getAttribute("type")).toBe("button");
        expect(shown(screen.getByText("Is this page useful?"))).toBe(true);
        expect(shown(screen.getByText("Thanks."))).toBe(false);
        expect(shown(screen.getByText("What was wrong?"))).toBe(false);
    });

    for (const [name, answer, text] of [
        ["Yes", "yes", "Thanks."],
        ["No", "no", "What was wrong?"],
    ] as const) {
        test(`answering "${name}" records ${answer}, then shows and focuses its response`, async () => {
            const onAnswer = vi.fn();
            const { container } = render(() => (
                <Subject
                    label="Page feedback"
                    yesLabel="Yes"
                    noLabel="No"
                    yesResponse={<p>Thanks.</p>}
                    noResponse={<p>What was wrong?</p>}
                    onAnswer={onAnswer}
                >
                    <p>Is this page useful?</p>
                </Subject>
            ));
            await fireEvent.click(screen.getByRole("button", { name }));
            await vi.waitFor(() =>
                expect(document.activeElement).toBe(
                    container.querySelector(`.page-feedback-${answer}-response`),
                ),
            );
            expect(onAnswer).toHaveBeenCalledTimes(1);
            expect(onAnswer).toHaveBeenCalledWith(answer);
            expect(container.querySelector(".page-feedback")!.getAttribute("data-answer")).toBe(
                answer,
            );
            expect(shown(screen.getByText("Is this page useful?"))).toBe(false);
            expect(shown(screen.getByText(text))).toBe(true);
        });
    }

    test("an answer given from outside shows its response", () => {
        render(() => (
            <Subject
                label="Page feedback"
                yesLabel="Yes"
                noLabel="No"
                yesResponse={<p>Thanks.</p>}
                noResponse={<p>What was wrong?</p>}
                answer="no"
            >
                <p>Is this page useful?</p>
            </Subject>
        ));
        expect(shown(screen.getByText("What was wrong?"))).toBe(true);
        expect(shown(screen.getByText("Is this page useful?"))).toBe(false);
    });
});
