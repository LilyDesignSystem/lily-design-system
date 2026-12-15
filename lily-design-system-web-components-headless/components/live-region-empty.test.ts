// Live regions from the Roadmaps integration (tasks.md P85-T5, findings 16 and 20): an empty region has no text at all, so
// a note added later is announced; live="none" keeps the role and leaves aria-live out, so a modal manager can hide it.
import { afterEach, describe, expect, test } from "vitest";
import { Alert } from "./alert.js";
import { Notification } from "./notification.js";
import { Toast } from "./toast.js";

for (const [tag, ctor] of [
    ["lily-alert", Alert],
    ["lily-notification", Notification],
    ["lily-toast", Toast],
] as const) {
    if (!customElements.get(tag)) customElements.define(tag, ctor);
}

afterEach(() => {
    document.body.innerHTML = "";
});

describe("live regions (P85-T5)", () => {
    for (const [tag, role] of [
        ["lily-alert", "alert"],
        ["lily-notification", "status"],
        ["lily-toast", "status"],
    ] as const) {
        test(`${tag}: empty, it has no text`, () => {
            document.body.innerHTML = `<${tag}></${tag}>`;
            expect(document.body.firstElementChild!.textContent).toBe("");
        });

        test(`${tag}: live="none" keeps role="${role}" and renders no aria-live`, () => {
            document.body.innerHTML = `<${tag} live="none"></${tag}>`;
            const host = document.body.firstElementChild!;
            const region = host.getAttribute("role") ? host : host.querySelector("[role]")!;
            expect(region.getAttribute("role")).toBe(role);
            expect(region.hasAttribute("aria-live")).toBe(false);
        });
    }
});
