// Expander from the Roadmaps integration (tasks.md P85-T7, finding 9): aria-controls names the region only while it is
// mounted, and focus follows the region.
import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { afterEach, describe, expect, test } from "vitest";
import { Expander } from "./Expander";

@Component({
    standalone: true,
    imports: [Expander],
    template: `<button id="outside">Elsewhere</button>
        <lily-expander label="Details" [(expanded)]="expanded" [focusOnOpen]="focusOnOpen()"
            ><input aria-label="Name" /><button type="button">Done</button></lily-expander
        >`,
})
class Host {
    readonly expanded = signal(false);
    readonly focusOnOpen = signal(false);
}

function setup(expanded: boolean, focusOnOpen = false) {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.expanded.set(expanded);
    fixture.componentInstance.focusOnOpen.set(focusOnOpen);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    return { fixture, root, trigger: root.querySelector<HTMLButtonElement>(".expander > button")! };
}

const set = async (fixture: ReturnType<typeof setup>["fixture"], value: boolean) => {
    fixture.componentInstance.expanded.set(value);
    fixture.detectChanges();
    await fixture.whenStable();
};

afterEach(() => {
    document.body.innerHTML = "";
});

describe("Expander (P85-T7)", () => {
    test("aria-controls names the region only while it is mounted", async () => {
        const { fixture, root, trigger } = setup(false);
        expect(trigger.hasAttribute("aria-controls")).toBe(false);
        await set(fixture, true);
        expect(
            root.querySelector("#" + trigger.getAttribute("aria-controls"))!.getAttribute("role"),
        ).toBe("region");
    });

    test("closing with focus inside the region returns focus to the trigger", async () => {
        const { fixture, root, trigger } = setup(true);
        root.querySelector<HTMLInputElement>("[role=region] input")!.focus();
        await set(fixture, false);
        expect(document.activeElement).toBe(trigger);
    });

    test("closing with focus elsewhere leaves it there", async () => {
        const { fixture, root } = setup(true);
        const outside = root.querySelector<HTMLButtonElement>("#outside")!;
        outside.focus();
        await set(fixture, false);
        expect(document.activeElement).toBe(outside);
    });

    test("focusOnOpen moves focus to the first control on opening, never on the first render", async () => {
        const { fixture, root } = setup(true, true);
        await fixture.whenStable();
        expect(root.contains(document.activeElement)).toBe(false);
        await set(fixture, false);
        await set(fixture, true);
        expect(document.activeElement).toBe(root.querySelector("[role=region] input"));
    });
});
