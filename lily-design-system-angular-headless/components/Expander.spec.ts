import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";
import { Component } from "@angular/core";

import { Expander } from "./Expander";

function make(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(Expander);
    for (const [key, value] of Object.entries({ label: "More", ...inputs }))
        fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture;
}

@Component({
    standalone: true,
    imports: [Expander],
    template: `<lily-expander label="More" [expanded]="true">
        <ng-template #trigger>Summary</ng-template>
        <ng-template #actions><button type="button" data-clear>Clear</button></ng-template>
        C
    </lily-expander>`,
})
class WithParts {}

describe("Expander", () => {
    test("renders the root with the base class and the className input", () => {
        const el = make({ className: "extra" }).nativeElement.querySelector("div.expander");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("the button controls a region that exists only while expanded", async () => {
        const fixture = make();
        const button = fixture.nativeElement.querySelector("button");
        expect(button.getAttribute("type")).toBe("button");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(button.textContent.trim()).toBe("More");
        expect(fixture.nativeElement.querySelector("[role=region]")).toBeNull();
        button.click();
        await fixture.whenStable();
        const region = fixture.nativeElement.querySelector("[role=region]");
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(button.getAttribute("aria-controls")).toBe(region.id);
        expect(region.getAttribute("aria-label")).toBe("More");
    });

    test("expanded is two-way", () => {
        const fixture = make();
        let seen: boolean | undefined;
        fixture.componentInstance.expanded.subscribe((value: boolean) => (seen = value));
        fixture.nativeElement.querySelector("button").click();
        expect(seen).toBe(true);
    });

    test("each instance has its own region id", () => {
        const a = make({ expanded: true }).nativeElement.querySelector("[role=region]").id;
        const b = make({ expanded: true }).nativeElement.querySelector("[role=region]").id;
        expect(a).not.toBe(b);
    });

    // The stable sub-classes a theme styles (components/expander; tasks.md P96-T75).
    test("the button and the content carry their sub-classes", () => {
        const root: HTMLElement = make({ label: "More", expanded: true }).nativeElement;
        expect(root.querySelector("button")!.className).toBe("expander-trigger");
        expect(root.querySelector("[role=region]")!.className).toBe("expander-content");
    });

    // trigger, actions and region, as in the Svelte and React catalogs (tasks.md P96-T75).
    test("the trigger template is the button's content; actions sit beside it, not inside", () => {
        const fixture = TestBed.createComponent(WithParts);
        fixture.detectChanges();
        const root: HTMLElement = fixture.nativeElement;
        const button = root.querySelector<HTMLButtonElement>("button.expander-trigger")!;
        expect(button.textContent!.trim()).toBe("Summary");
        const clear = root.querySelector("[data-clear]")!;
        expect(button.contains(clear)).toBe(false);
        expect(clear.closest(".expander-actions")!.previousElementSibling).toBe(button);
        expect(root.querySelector(".expander-actions")!.nextElementSibling!.className).toBe(
            "expander-content",
        );
    });

    test("without those templates the button shows the label and there is no actions wrapper", () => {
        const root: HTMLElement = make({ label: "More" }).nativeElement;
        expect(root.querySelector("button")!.textContent!.trim()).toBe("More");
        expect(root.querySelector(".expander-actions")).toBeNull();
    });

    test("region false: the content is not a second labelled region", () => {
        const root: HTMLElement = make({
            label: "More",
            expanded: true,
            region: false,
        }).nativeElement;
        const content = root.querySelector(".expander-content")!;
        expect(content.hasAttribute("role")).toBe(false);
        expect(content.hasAttribute("aria-label")).toBe(false);
        expect(root.querySelector("button")!.getAttribute("aria-controls")).toBe(content.id);
    });
});
