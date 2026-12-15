// The live-region props (2026-12-14): every component that renders aria-live takes `live` ("polite", "assertive" or
// "off") and `atomic` (aria-atomic). The default is unchanged: each keeps the aria-live it had, and only alert and
// streaming-text render aria-atomic="true" unless `atomic` is set.
import { render } from "@testing-library/react";
import type React from "react";
import { describe, expect, test } from "vitest";

import Alert from "./Alert";
import Banner from "./Banner";
import BeachBall from "./BeachBall";
import FileUpload from "./FileUpload";
import Loading from "./Loading";
import MedicalBanner from "./MedicalBanner";
import NewsletterSignup from "./NewsletterSignup";
import Notification from "./Notification";
import ProgressSpinner from "./ProgressSpinner";
import Scroller from "./Scroller";
import Sonner from "./Sonner";
import StreamingText from "./StreamingText";
import SuperBanner from "./SuperBanner";
import TimerButton from "./TimerButton";
import Toast from "./Toast";
import ValidationList from "./ValidationList";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = React.ComponentType<any>;
const cases: [string, Any, Record<string, unknown>, string, string | null][] = [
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

const extra = (name: string) => (name === "Scroller" ? { background: <div>BG</div> } : {});

describe("live and atomic", () => {
    for (const [name, Component, props, live, atomic] of cases) {
        test(`${name} keeps its default aria-live and aria-atomic`, () => {
            const { container } = render(
                <Component
                    {...props}
                    {...extra(name)}
                >
                    Hi
                </Component>,
            );
            const el = container.querySelector("[aria-live]")!;
            expect(el.getAttribute("aria-live")).toBe(live);
            expect(el.getAttribute("aria-atomic")).toBe(atomic);
        });

        test(`${name} renders live and atomic`, () => {
            const { container } = render(
                <Component
                    {...props}
                    {...extra(name)}
                    live="off"
                    atomic={false}
                >
                    Hi
                </Component>,
            );
            const el = container.querySelector("[aria-live]")!;
            expect(el.getAttribute("aria-live")).toBe("off");
            expect(el.getAttribute("aria-atomic")).toBe("false");
        });
    }
});
