// Live regions from the Roadmaps integration (tasks.md P85-T5, findings 16 and 20): an empty region has no text at all, so
// a note added later is announced; live={null} keeps the role and leaves aria-live out, so a modal manager can hide it.
import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";
import { Alert } from "./Alert";
import { Notification } from "./Notification";
import { Toast } from "./Toast";

const regions = [
    ["alert", Alert, "alert"],
    ["notification", Notification, "status"],
    ["toast", Toast, "status"],
] as const;

describe("live regions (P85-T5)", () => {
    for (const [name, Component, role] of regions) {
        test(`${name}: empty, it has no text, not even whitespace`, () => {
            const fixture = TestBed.createComponent(Component as never);
            fixture.detectChanges();
            expect(fixture.nativeElement.querySelector(`.${name}`).textContent).toBe("");
        });

        test(`${name}: live null keeps role="${role}" and renders no aria-live`, () => {
            const fixture = TestBed.createComponent(Component as never);
            fixture.componentRef.setInput("live", null);
            fixture.detectChanges();
            const region = fixture.nativeElement.querySelector(`.${name}`);
            expect(region.getAttribute("role")).toBe(role);
            expect(region.hasAttribute("aria-live")).toBe(false);
        });
    }
});
