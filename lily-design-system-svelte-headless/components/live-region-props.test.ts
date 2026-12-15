// The live-region props (2026-12-14): every component that renders aria-live takes `live` ("polite", "assertive" or
// "off") and `atomic` (aria-atomic). The default is unchanged: each keeps the aria-live it had, and only alert and
// streaming-text render aria-atomic="true" unless `atomic` is set.
import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, test } from "vitest";

import Alert from "./Alert/Alert.svelte";
import Banner from "./Banner/Banner.svelte";
import BeachBall from "./BeachBall/BeachBall.svelte";
import FileUpload from "./FileUpload/FileUpload.svelte";
import Loading from "./Loading/Loading.svelte";
import MedicalBanner from "./MedicalBanner/MedicalBanner.svelte";
import NewsletterSignup from "./NewsletterSignup/NewsletterSignup.svelte";
import Notification from "./Notification/Notification.svelte";
import ProgressSpinner from "./ProgressSpinner/ProgressSpinner.svelte";
import Scroller from "./Scroller/Scroller.svelte";
import Sonner from "./Sonner/Sonner.svelte";
import StreamingText from "./StreamingText/StreamingText.svelte";
import SuperBanner from "./SuperBanner/SuperBanner.svelte";
import TimerButton from "./TimerButton/TimerButton.svelte";
import Toast from "./Toast/Toast.svelte";
import ValidationList from "./ValidationList/ValidationList.svelte";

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

const snippet = (html: string) => createRawSnippet(() => ({ render: () => html }));
const content = { children: snippet("<span>Hi</span>"), background: snippet("<div>BG</div>") };

describe("live and atomic", () => {
    for (const [name, Component, props, live, atomic] of cases) {
        test(`${name} keeps its default aria-live and aria-atomic`, () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const { container } = render(Component as any, { props: { ...props, ...content } });
            const el = container.querySelector("[aria-live]")!;
            expect(el.getAttribute("aria-live")).toBe(live);
            expect(el.getAttribute("aria-atomic")).toBe(atomic);
        });

        test(`${name} renders live and atomic`, () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const { container } = render(Component as any, {
                props: { ...props, ...content, live: "off", atomic: false },
            });
            const el = container.querySelector("[aria-live]")!;
            expect(el.getAttribute("aria-live")).toBe("off");
            expect(el.getAttribute("aria-atomic")).toBe("false");
        });

        test(`${name} renders atomic true`, () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const { container } = render(Component as any, {
                props: { ...props, ...content, atomic: true },
            });
            const el = container.querySelector("[aria-live]")!;
            expect(el.getAttribute("aria-atomic")).toBe("true");
        });
    }
});
