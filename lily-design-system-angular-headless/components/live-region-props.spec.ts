// The live-region props (2026-12-14): every component that renders aria-live takes `live` ("polite", "assertive" or
// "off") and `atomic` (aria-atomic). The default is unchanged: each keeps the aria-live it had, and only alert and
// streaming-text render aria-atomic="true" unless `atomic` is set.
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { Alert } from "./Alert";
import { Banner } from "./Banner";
import { BeachBall } from "./BeachBall";
import { FileUpload } from "./FileUpload";
import { Loading } from "./Loading";
import { MedicalBanner } from "./MedicalBanner";
import { NewsletterSignup } from "./NewsletterSignup";
import { Notification } from "./Notification";
import { ProgressSpinner } from "./ProgressSpinner";
import { Scroller } from "./Scroller";
import { Sonner } from "./Sonner";
import { StreamingText } from "./StreamingText";
import { SuperBanner } from "./SuperBanner";
import { TimerButton } from "./TimerButton";
import { Toast } from "./Toast";
import { ValidationList } from "./ValidationList";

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

function make(component: unknown, inputs: Record<string, unknown>): HTMLElement {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fixture = TestBed.createComponent(component as any);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector("[aria-live]");
}

describe("live and atomic", () => {
    for (const [name, component, inputs, live, atomic] of cases) {
        test(`${name} keeps its default aria-live and aria-atomic`, () => {
            const el = make(component, inputs);
            expect(el.getAttribute("aria-live")).toBe(live);
            expect(el.getAttribute("aria-atomic")).toBe(atomic);
        });

        test(`${name} renders live and atomic`, () => {
            const el = make(component, { ...inputs, live: "off", atomic: false });
            expect(el.getAttribute("aria-live")).toBe("off");
            expect(el.getAttribute("aria-atomic")).toBe("false");
        });
    }
});
