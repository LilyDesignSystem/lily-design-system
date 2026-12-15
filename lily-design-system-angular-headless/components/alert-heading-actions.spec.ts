// Alert heading level and actions from the Roadmaps integration (tasks.md P85-T7, finding 21): a first-load panel needs a
// real heading, and a refresh warning a retry action under the message.
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";
import { Alert } from "./Alert";

@Component({
    standalone: true,
    imports: [Alert],
    template: `<lily-alert heading="Out of date" [headingLevel]="2" [hasActions]="true"
        >Refresh the page.<button actions type="button">Retry</button></lily-alert
    >`,
})
class WithActions {}

describe("Alert (P85-T7)", () => {
    test("headingLevel renders a real heading, and actions render after the message", () => {
        const fixture = TestBed.createComponent(WithActions);
        fixture.detectChanges();
        const root: HTMLElement = fixture.nativeElement;
        expect(root.querySelector("h2.alert-heading")!.textContent).toBe("Out of date");
        const last = root.querySelector(".alert")!.lastElementChild!;
        expect(last.className).toBe("alert-actions");
        expect(last.querySelector("button")!.textContent).toBe("Retry");
    });

    test("without headingLevel the heading stays <p><strong>, and there is no actions element", () => {
        const fixture = TestBed.createComponent(Alert);
        fixture.componentRef.setInput("heading", "Saved");
        fixture.detectChanges();
        const root: HTMLElement = fixture.nativeElement;
        expect(root.querySelector("p > strong")!.textContent).toBe("Saved");
        expect(root.querySelector("h1, h2, h3, h4, h5, h6, .alert-actions")).toBeNull();
    });
});
