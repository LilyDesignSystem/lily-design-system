import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { TestBed } from "@angular/core/testing";

import { QuickExitLink } from "./QuickExitLink";
import { exitNavigation } from "./quick-exit";

const replace = vi.fn();
beforeEach(() => {
    replace.mockReset();
    vi.spyOn(exitNavigation, "replace").mockImplementation(replace);
});
afterEach(() => vi.restoreAllMocks());

const shift = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }));

function make(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(QuickExitLink);
    fixture.componentRef.setInput("href", "/safe");
    for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
    return { fixture, link: fixture.nativeElement.querySelector("a") as HTMLAnchorElement };
}

describe("QuickExitLink", () => {
    test("renders one link to the safe page that tells the safe site nothing", () => {
        const { link } = make({ className: "extra" });
        expect(link.className).toContain("quick-exit-link");
        expect(link.classList.contains("extra")).toBe(true);
        expect(link.getAttribute("href")).toBe("/safe");
        expect(link.getAttribute("rel")).toBe("nofollow noreferrer");
        expect(link.hasAttribute("aria-label")).toBe(false);
    });

    test("activating it emits exit, then replaces the history entry", () => {
        const { fixture, link } = make();
        const order: string[] = [];
        replace.mockImplementation(() => order.push("replace"));
        fixture.componentInstance.exit.subscribe(() => order.push("exit"));
        const click = new MouseEvent("click", { bubbles: true, cancelable: true });
        link.dispatchEvent(click);
        expect(click.defaultPrevented).toBe(true);
        expect(replace).toHaveBeenCalledWith("/safe");
        expect(order).toEqual(["exit", "replace"]);
    });

    test("Shift three times leaves; another key in between does not", () => {
        make();
        shift();
        shift();
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
        shift();
        expect(replace).not.toHaveBeenCalled();
        shift();
        shift();
        expect(replace).toHaveBeenCalledWith("/safe");
    });

    test("with shortcut off, Shift does nothing; destroyed, it stops listening", () => {
        const { fixture } = make({ shortcut: false });
        shift();
        shift();
        shift();
        expect(replace).not.toHaveBeenCalled();
        fixture.componentRef.setInput("shortcut", true);
        fixture.detectChanges();
        fixture.destroy();
        shift();
        shift();
        shift();
        expect(replace).not.toHaveBeenCalled();
    });

    test("sets aria-label from the label input", () => {
        const { link } = make({ label: "Leave this site now" });
        expect(link.getAttribute("aria-label")).toBe("Leave this site now");
    });
});
