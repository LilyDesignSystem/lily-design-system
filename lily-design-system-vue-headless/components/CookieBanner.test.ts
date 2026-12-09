import { cleanup, fireEvent, render, screen } from "@testing-library/vue";
import { afterEach, describe, expect, test, vi } from "vitest";

import Subject from "./CookieBanner.vue";

afterEach(cleanup);

const shown = (el: Element) => !el.closest("[hidden]");

describe("CookieBanner", () => {
    test("is a region named by its label, with two buttons of equal weight and nothing chosen", () => {
        render(Subject, {
            props: {
                label: "Cookies on Example",
                acceptLabel: "Accept additional cookies",
                rejectLabel: "Reject additional cookies",
            },
            attrs: { class: "extra" },
            slots: {
                default: "<p>May we use analytics cookies?</p>",
                accepted: "<p>You accepted.</p>",
                rejected: "<p>You rejected.</p>",
            },
        });
        const region = screen.getByRole("region", { name: "Cookies on Example" });
        expect(region.tagName).toBe("SECTION");
        expect(region.className).toContain("cookie-banner");
        expect(region.className).toContain("extra");
        expect(region.hasAttribute("data-decision")).toBe(false);
        const accept = screen.getByRole("button", { name: "Accept additional cookies" });
        const reject = screen.getByRole("button", { name: "Reject additional cookies" });
        expect(accept.tagName).toBe(reject.tagName);
        expect(accept.getAttribute("type")).toBe("button");
        expect(shown(screen.getByText("May we use analytics cookies?"))).toBe(true);
        expect(shown(screen.getByText("You accepted."))).toBe(false);
        expect(shown(screen.getByText("You rejected."))).toBe(false);
    });

    for (const [name, decision, text] of [
        ["Accept additional cookies", "accepted", "You accepted."],
        ["Reject additional cookies", "rejected", "You rejected."],
    ] as const) {
        test(`choosing "${name}" records ${decision}, then shows and focuses its confirmation`, async () => {
            const onDecision = vi.fn();
            const { container } = render(Subject, {
                props: {
                    label: "Cookies on Example",
                    acceptLabel: "Accept additional cookies",
                    rejectLabel: "Reject additional cookies",
                    onDecision,
                },
                slots: {
                    default: "<p>May we use analytics cookies?</p>",
                    accepted: "<p>You accepted.</p>",
                    rejected: "<p>You rejected.</p>",
                },
            });
            await fireEvent.click(screen.getByRole("button", { name }));
            await vi.waitFor(() =>
                expect(document.activeElement).toBe(
                    container.querySelector(`.cookie-banner-${decision}`),
                ),
            );
            expect(onDecision).toHaveBeenCalledTimes(1);
            expect(onDecision).toHaveBeenCalledWith(decision);
            expect(container.querySelector(".cookie-banner")!.getAttribute("data-decision")).toBe(
                decision,
            );
            expect(shown(screen.getByText("May we use analytics cookies?"))).toBe(false);
            expect(shown(screen.getByText(text))).toBe(true);
        });
    }

    test("a decision given from outside shows its confirmation", () => {
        render(Subject, {
            props: {
                label: "Cookies on Example",
                acceptLabel: "Accept additional cookies",
                rejectLabel: "Reject additional cookies",
                decision: "rejected",
            },
            slots: {
                default: "<p>May we use analytics cookies?</p>",
                accepted: "<p>You accepted.</p>",
                rejected: "<p>You rejected.</p>",
            },
        });
        expect(shown(screen.getByText("You rejected."))).toBe(true);
        expect(shown(screen.getByText("May we use analytics cookies?"))).toBe(false);
    });

    test("hideLabel gives a hide button after a choice, which hides the banner", async () => {
        const { container } = render(Subject, {
            props: {
                label: "Cookies on Example",
                acceptLabel: "Accept additional cookies",
                rejectLabel: "Reject additional cookies",
                hideLabel: "Hide this message",
            },
            slots: {
                default: "<p>May we use analytics cookies?</p>",
                accepted: "<p>You accepted.</p>",
                rejected: "<p>You rejected.</p>",
            },
        });
        const hide = container.querySelector<HTMLButtonElement>(".cookie-banner-hide")!;
        expect(hide.hidden).toBe(true);
        await fireEvent.click(screen.getByRole("button", { name: "Accept additional cookies" }));
        expect(hide.hidden).toBe(false);
        await fireEvent.click(screen.getByRole("button", { name: "Hide this message" }));
        expect(container.querySelector<HTMLElement>(".cookie-banner")!.hidden).toBe(true);
    });

    test("without hideLabel there is no hide button", () => {
        const { container } = render(Subject, {
            props: {
                label: "Cookies on Example",
                acceptLabel: "Accept additional cookies",
                rejectLabel: "Reject additional cookies",
            },
            slots: {
                default: "<p>May we use analytics cookies?</p>",
                accepted: "<p>You accepted.</p>",
                rejected: "<p>You rejected.</p>",
            },
        });
        expect(container.querySelector(".cookie-banner-hide")).toBeNull();
    });
});
