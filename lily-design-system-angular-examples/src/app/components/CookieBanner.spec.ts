import { describe, expect, test } from "vitest";
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { CookieBanner, type CookieDecision } from "./CookieBanner";

@Component({
    standalone: true,
    imports: [CookieBanner],
    template: `<lily-cookie-banner
        label="Cookies on Example"
        acceptLabel="Accept additional cookies"
        rejectLabel="Reject additional cookies"
        className="extra"
        [hideLabel]="hideLabel"
        [(decision)]="decision"
    >
        <p>May we use analytics cookies?</p>
        <p accepted>You accepted.</p>
        <p rejected>You rejected.</p>
    </lily-cookie-banner>`,
})
class Host {
    hideLabel = "";
    decision: CookieDecision | undefined = undefined;
}

function make(set: Partial<Host> = {}) {
    const fixture = TestBed.createComponent(Host);
    Object.assign(fixture.componentInstance, set);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const text = (t: string) => [...root.querySelectorAll("p")].find((p) => p.textContent === t)!;
    const shown = (el: Element) => !el.closest("[hidden]");
    const button = (name: string) =>
        [...root.querySelectorAll("button")].find((b) => b.textContent!.trim() === name)!;
    return { fixture, root, text, shown, button };
}

describe("CookieBanner", () => {
    test("is a region named by its label, with two buttons of equal weight and nothing chosen", () => {
        const { root, text, shown, button } = make();
        const section = root.querySelector("section")!;
        expect(section.className).toContain("cookie-banner");
        expect(section.classList.contains("extra")).toBe(true);
        expect(section.getAttribute("aria-label")).toBe("Cookies on Example");
        expect(section.hasAttribute("data-decision")).toBe(false);
        expect(button("Accept additional cookies").getAttribute("type")).toBe("button");
        expect(button("Reject additional cookies").getAttribute("type")).toBe("button");
        expect(shown(text("May we use analytics cookies?"))).toBe(true);
        expect(shown(text("You accepted."))).toBe(false);
        expect(shown(text("You rejected."))).toBe(false);
        expect(root.querySelector(".cookie-banner-hide")).toBeNull();
    });

    for (const [name, decision, message] of [
        ["Accept additional cookies", "accepted", "You accepted."],
        ["Reject additional cookies", "rejected", "You rejected."],
    ] as const) {
        test(`choosing "${name}" records ${decision}, then shows and focuses its confirmation`, async () => {
            const { fixture, root, text, shown, button } = make();
            button(name).click();
            fixture.detectChanges();
            await Promise.resolve();
            expect(fixture.componentInstance.decision).toBe(decision);
            expect(root.querySelector("section")!.getAttribute("data-decision")).toBe(decision);
            expect(shown(text("May we use analytics cookies?"))).toBe(false);
            expect(shown(text(message))).toBe(true);
            expect(document.activeElement).toBe(root.querySelector(`.cookie-banner-${decision}`));
        });
    }

    test("a decision given from outside shows its confirmation", () => {
        const { text, shown } = make({ decision: "rejected" });
        expect(shown(text("You rejected."))).toBe(true);
        expect(shown(text("May we use analytics cookies?"))).toBe(false);
    });

    test("hideLabel gives a hide button after a choice, which hides the banner", () => {
        const { fixture, root, button } = make({ hideLabel: "Hide this message" });
        const hide = root.querySelector<HTMLButtonElement>(".cookie-banner-hide")!;
        expect(hide.hidden).toBe(true);
        button("Accept additional cookies").click();
        fixture.detectChanges();
        expect(hide.hidden).toBe(false);
        hide.click();
        fixture.detectChanges();
        expect(root.querySelector<HTMLElement>("section")!.hidden).toBe(true);
    });
});
