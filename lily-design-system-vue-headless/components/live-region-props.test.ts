// The live-region props (2026-12-14): every component that renders aria-live takes `live` ("polite", "assertive" or
// "off") and `atomic` (aria-atomic). The default is unchanged: each keeps the aria-live it had, and only alert and
// streaming-text render aria-atomic="true" unless `atomic` is set.
import { render } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Alert from "./Alert.vue";
import Banner from "./Banner.vue";
import BeachBall from "./BeachBall.vue";
import FileUpload from "./FileUpload.vue";
import Loading from "./Loading.vue";
import MedicalBanner from "./MedicalBanner.vue";
import NewsletterSignup from "./NewsletterSignup.vue";
import Notification from "./Notification.vue";
import ProgressSpinner from "./ProgressSpinner.vue";
import Scroller from "./Scroller.vue";
import Sonner from "./Sonner.vue";
import StreamingText from "./StreamingText.vue";
import SuperBanner from "./SuperBanner.vue";
import TimerButton from "./TimerButton.vue";
import Toast from "./Toast.vue";
import ValidationList from "./ValidationList.vue";

const cases: [string, unknown, Record<string, unknown>, string, string | null][] = [
    ["Alert", Alert, {}, "assertive", "true"],
    ["Banner", Banner, { label: "Notice" }, "polite", null],
    ["BeachBall", BeachBall, { label: "Busy" }, "polite", null],
    ["FileUpload", FileUpload, { label: "Upload" }, "polite", null],
    ["Loading", Loading, { label: "Busy" }, "polite", null],
    ["MedicalBanner", MedicalBanner, { label: "Notice" }, "polite", null],
    [
        "NewsletterSignup",
        NewsletterSignup,
        { label: "Newsletter", emailLabel: "Email", submitLabel: "Subscribe" },
        "polite",
        null,
    ],
    ["Notification", Notification, { label: "Notice" }, "polite", null],
    ["ProgressSpinner", ProgressSpinner, { label: "Busy" }, "polite", null],
    ["Scroller", Scroller, {}, "polite", null],
    ["Sonner", Sonner, { label: "Notices" }, "polite", null],
    ["StreamingText", StreamingText, { label: "Answer" }, "polite", "true"],
    ["SuperBanner", SuperBanner, { label: "Notice" }, "assertive", null],
    ["TimerButton", TimerButton, { label: "Auto", duration: 5 }, "polite", null],
    ["Toast", Toast, { label: "Notice" }, "polite", null],
    ["ValidationList", ValidationList, { label: "Rules" }, "polite", null],
];

const slots = { default: "Hi", background: "BG" };

describe("live and atomic", () => {
    for (const [name, Component, props, live, atomic] of cases) {
        test(`${name} keeps its default aria-live and aria-atomic`, () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const { container } = render(Component as any, { props, slots });
            const el = container.querySelector("[aria-live]")!;
            expect(el.getAttribute("aria-live")).toBe(live);
            expect(el.getAttribute("aria-atomic")).toBe(atomic);
        });

        test(`${name} renders live and atomic`, () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const { container } = render(Component as any, {
                props: { ...props, live: "off", atomic: false },
                slots,
            });
            const el = container.querySelector("[aria-live]")!;
            expect(el.getAttribute("aria-live")).toBe("off");
            expect(el.getAttribute("aria-atomic")).toBe("false");
        });
    }
});
