// The live-region props (2026-12-14; file-upload renders no status line here): every component that renders aria-live takes `live` ("polite", "assertive" or
// "off") and `atomic` (aria-atomic). The default is unchanged: each keeps the aria-live it had, and only alert and
// streaming-text render aria-atomic="true" unless `atomic` is set.
import { describe, expect, it } from "vitest";
import { render } from "../test/render.js";

const cases = [
    ["alert", {}, "assertive", "true"],
    ["banner", { label: "Notice" }, "polite", null],
    ["beach-ball", { label: "Busy" }, "polite", null],
    ["loading", { label: "Busy" }, "polite", null],
    ["medical-banner", { label: "Notice" }, "polite", null],
    [
        "newsletter-signup",
        { label: "Newsletter", emailLabel: "Email", submitLabel: "Subscribe" },
        "polite",
        null,
    ],
    ["notification", { label: "Notice" }, "polite", null],
    ["progress-spinner", { label: "Busy" }, "polite", null],
    ["scroller", {}, "polite", null],
    ["sonner", { label: "Notices" }, "polite", null],
    ["streaming-text", { label: "Answer" }, "polite", "true"],
    ["super-banner", { label: "Notice" }, "assertive", null],
    ["timer-button", { label: "Auto", duration: 5 }, "polite", null],
    ["toast", { label: "Notice" }, "polite", null],
    ["validation-list", { label: "Rules" }, "polite", null],
];

describe("live and atomic", () => {
    for (const [name, params, live, atomic] of cases) {
        it(`${name} keeps its default aria-live and aria-atomic`, () => {
            const el = render(name, params, "Hi").document.querySelector("[aria-live]");
            expect(el.getAttribute("aria-live")).toBe(live);
            expect(el.getAttribute("aria-atomic")).toBe(atomic);
        });

        it(`${name} renders live and atomic`, () => {
            const el = render(
                name,
                { ...params, live: "off", atomic: false },
                "Hi",
            ).document.querySelector("[aria-live]");
            expect(el.getAttribute("aria-live")).toBe("off");
            expect(el.getAttribute("aria-atomic")).toBe("false");
        });
    }
});
