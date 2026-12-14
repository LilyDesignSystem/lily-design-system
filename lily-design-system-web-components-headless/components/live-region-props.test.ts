// The live-region props (2026-12-14): every component that renders aria-live takes `live` ("polite", "assertive" or
// "off") and `atomic` (aria-atomic). The default is unchanged: each keeps the aria-live it had, and only alert and
// streaming-text render aria-atomic="true" unless `atomic` is set.
import { afterEach, describe, expect, test } from "vitest";

import { Alert } from "./alert.js";
import { Banner } from "./banner.js";
import { BeachBall } from "./beach-ball.js";
import { FileUpload } from "./file-upload.js";
import { Loading } from "./loading.js";
import { MedicalBanner } from "./medical-banner.js";
import { NewsletterSignup } from "./newsletter-signup.js";
import { Notification } from "./notification.js";
import { ProgressSpinner } from "./progress-spinner.js";
import { Scroller } from "./scroller.js";
import { Sonner } from "./sonner.js";
import { StreamingText } from "./streaming-text.js";
import { SuperBanner } from "./super-banner.js";
import { TimerButton } from "./timer-button.js";
import { Toast } from "./toast.js";
import { ValidationList } from "./validation-list.js";

const cases: [string, CustomElementConstructor, string, string, string | null][] = [
    ["lily-alert", Alert, "", "assertive", "true"],
    ["lily-banner", Banner, 'label="Notice"', "polite", null],
    ["lily-beach-ball", BeachBall, 'label="Busy"', "polite", null],
    ["lily-file-upload", FileUpload, 'label="Upload"', "polite", null],
    ["lily-loading", Loading, 'label="Busy"', "polite", null],
    ["lily-medical-banner", MedicalBanner, 'label="Notice"', "polite", null],
    [
        "lily-newsletter-signup",
        NewsletterSignup,
        'label="Newsletter" email-label="Email" submit-label="Subscribe"',
        "polite",
        null,
    ],
    ["lily-notification", Notification, 'label="Notice"', "polite", null],
    ["lily-progress-spinner", ProgressSpinner, 'label="Busy"', "polite", null],
    ["lily-scroller", Scroller, "", "polite", null],
    ["lily-sonner", Sonner, 'label="Notices"', "polite", null],
    ["lily-streaming-text", StreamingText, 'label="Answer"', "polite", "true"],
    ["lily-super-banner", SuperBanner, 'label="Notice"', "assertive", null],
    ["lily-timer-button", TimerButton, 'label="Auto" duration="5"', "polite", null],
    ["lily-toast", Toast, 'label="Notice"', "polite", null],
    ["lily-validation-list", ValidationList, 'label="Rules"', "polite", null],
];

for (const [tag, element] of cases)
    if (!customElements.get(tag)) customElements.define(tag, element);

afterEach(() => {
    document.body.innerHTML = "";
});

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

async function make(tag: string, attributes: string): Promise<HTMLElement> {
    document.body.innerHTML = `<${tag} ${attributes}>Hi</${tag}>`;
    await settle();
    const host = document.body.firstElementChild as HTMLElement;
    return host;
}
const region = (host: HTMLElement) =>
    (host.hasAttribute("aria-live") ? host : host.querySelector("[aria-live]")) as HTMLElement;

describe("live and atomic", () => {
    for (const [tag, , attributes, live, atomic] of cases) {
        test(`${tag} keeps its default aria-live and aria-atomic`, async () => {
            const el = region(await make(tag, attributes));
            expect(el.getAttribute("aria-live")).toBe(live);
            expect(el.getAttribute("aria-atomic")).toBe(atomic);
        });

        test(`${tag} renders live and atomic`, async () => {
            const el = region(await make(tag, `${attributes} live="off" atomic="false"`));
            expect(el.getAttribute("aria-live")).toBe("off");
            expect(el.getAttribute("aria-atomic")).toBe("false");
        });

        test(`${tag} shows a later change to live and atomic`, async () => {
            const host = await make(tag, attributes);
            host.setAttribute("live", "off");
            host.setAttribute("atomic", "");
            await settle();
            expect(region(host).getAttribute("aria-live")).toBe("off");
            expect(region(host).getAttribute("aria-atomic")).toBe("true");
            host.removeAttribute("live");
            host.removeAttribute("atomic");
            await settle();
            expect(region(host).getAttribute("aria-live")).toBe(live);
            expect(region(host).getAttribute("aria-atomic")).toBe(atomic);
        });
    }
});
