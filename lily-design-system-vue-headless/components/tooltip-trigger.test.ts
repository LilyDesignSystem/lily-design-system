// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
    attach,
    autoInit,
    railController,
    revealWhenCompact,
    TOOLTIP_LEAVE_MS,
    tooltipTrigger,
} from "./tooltip-trigger.js";

let trigger: HTMLButtonElement;
let tooltip: HTMLDivElement;
let seen: boolean[];
let controller: ReturnType<typeof tooltipTrigger>;
let enabled: boolean;

const visible = () => seen[seen.length - 1] ?? false;
const pointer = (node: Element, type: string, pointerType = "mouse") => {
    const event = new Event(type);
    Object.defineProperty(event, "pointerType", { value: pointerType });
    node.dispatchEvent(event);
};
const escape = (node: Element = trigger) => {
    const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    node.dispatchEvent(event);
    return event;
};

beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '<div id="outer"><button>i</button><div>Tip</div></div>';
    trigger = document.querySelector("button")!;
    tooltip = document.querySelector("#outer > div")!;
    seen = [];
    enabled = true;
    controller = tooltipTrigger(trigger, tooltip, {
        onChange: (next) => seen.push(next),
        enabled: () => enabled,
    });
});
afterEach(() => {
    controller.destroy();
    vi.useRealTimers();
});

describe("tooltipTrigger", () => {
    test("shows on pointer entry and hides after the pointer leaves", () => {
        pointer(trigger, "pointerenter");
        expect(visible()).toBe(true);
        pointer(trigger, "pointerleave");
        vi.advanceTimersByTime(TOOLTIP_LEAVE_MS);
        expect(visible()).toBe(false);
    });

    test("stays while the pointer moves onto the tooltip, however long it rests there", () => {
        pointer(trigger, "pointerenter");
        pointer(trigger, "pointerleave");
        vi.advanceTimersByTime(TOOLTIP_LEAVE_MS - 1);
        pointer(tooltip, "pointerenter");
        vi.advanceTimersByTime(60_000);
        expect(visible()).toBe(true);
        pointer(tooltip, "pointerleave");
        vi.advanceTimersByTime(TOOLTIP_LEAVE_MS);
        expect(visible()).toBe(false);
    });

    test("shows on keyboard focus and hides when focus leaves", () => {
        trigger.focus();
        expect(visible()).toBe(true);
        trigger.blur();
        expect(visible()).toBe(false);
    });

    test("Escape hides it and goes no further, until the trigger is left and entered again", () => {
        const outer = vi.fn();
        document.querySelector("#outer")!.addEventListener("keydown", outer);
        trigger.focus();
        const event = escape();
        expect(visible()).toBe(false);
        expect(event.defaultPrevented).toBe(true);
        expect(outer).not.toHaveBeenCalled();
        pointer(trigger, "pointerenter");
        expect(visible()).toBe(false);
        // A second Escape, with nothing showing, belongs to whatever surrounds the trigger.
        expect(escape().defaultPrevented).toBe(false);
        expect(outer).toHaveBeenCalledTimes(1);
        pointer(trigger, "pointerleave");
        vi.advanceTimersByTime(TOOLTIP_LEAVE_MS);
        trigger.blur();
        trigger.focus();
        expect(visible()).toBe(true);
    });

    test("a touch does not show it", () => {
        pointer(trigger, "pointerenter", "touch");
        expect(visible()).toBe(false);
    });

    test("enabled() false keeps it hidden, and refresh() follows a change", () => {
        pointer(trigger, "pointerenter");
        enabled = false;
        controller.refresh();
        expect(visible()).toBe(false);
        enabled = true;
        controller.refresh();
        expect(visible()).toBe(true);
    });

    test("ties the tooltip to its trigger, and destroy() removes what it added", () => {
        const name = trigger.style.getPropertyValue("anchor-name");
        expect(name).toMatch(/^--lily-tooltip-/);
        expect(tooltip.style.getPropertyValue("position-anchor")).toBe(name);
        controller.destroy();
        expect(trigger.style.getPropertyValue("anchor-name")).toBe("");
        pointer(trigger, "pointerenter");
        expect(visible()).toBe(false);
    });
});

describe("autoInit", () => {
    test("wires plain markup, showing and hiding the element itself", () => {
        document.body.innerHTML =
            '<button id="b">i</button><div data-lily-tooltip-trigger="b" aria-hidden="true">Tip</div><div data-lily-tooltip-trigger="none">x</div>';
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const attached = autoInit();
        const tip = document.querySelector<HTMLElement>('[data-lily-tooltip-trigger="b"]')!;
        expect(tip.hidden).toBe(true);
        pointer(document.querySelector("#b")!, "pointerenter");
        expect(tip.hidden).toBe(false);
        expect(tip.getAttribute("aria-hidden")).toBe("false");
        pointer(document.querySelector("#b")!, "pointerleave");
        vi.advanceTimersByTime(TOOLTIP_LEAVE_MS);
        expect(tip.hidden).toBe(true);
        expect(warn).toHaveBeenCalledTimes(1);
        warn.mockRestore();
        for (const one of attached) one.destroy();
    });
});

describe("edges", () => {
    test("a keydown that is not Escape, or one already handled, leaves it showing", () => {
        trigger.focus();
        pointer(trigger, "pointerenter");
        trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
        const handled = new KeyboardEvent("keydown", { key: "Escape", cancelable: true });
        handled.preventDefault();
        trigger.dispatchEvent(handled);
        expect(visible()).toBe(true);
    });

    test("focus that is not keyboard focus does not show it; with no :focus-visible, any focus does", () => {
        vi.spyOn(trigger, "matches").mockReturnValue(false);
        trigger.focus();
        expect(visible()).toBe(false);
        trigger.blur();
        vi.spyOn(trigger, "matches").mockImplementation(() => {
            throw new SyntaxError("no :focus-visible");
        });
        trigger.focus();
        expect(visible()).toBe(true);
    });

    test("keeps an anchor-name the trigger already has", () => {
        const own = document.body.appendChild(document.createElement("button"));
        own.style.setProperty("anchor-name", "--mine");
        const tip = document.body.appendChild(document.createElement("div"));
        const second = tooltipTrigger(own, tip, { onChange: () => {} });
        expect(tip.style.getPropertyValue("position-anchor")).toBe("--mine");
        second.destroy();
        expect(own.style.getPropertyValue("anchor-name")).toBe("--mine");
    });

    test("attach opens and closes a popover where there is one, and ignores an already-in-state error", () => {
        const tip = document.body.appendChild(document.createElement("div"));
        tip.setAttribute("popover", "manual");
        const show = vi.fn();
        const hide = vi.fn(() => {
            throw new Error("InvalidStateError");
        });
        Object.assign(tip, { showPopover: show, hidePopover: hide });
        trigger.id = "t";
        const wired = attach(tip, "t");
        expect(hide).toHaveBeenCalledTimes(1);
        pointer(trigger, "pointerenter");
        expect(show).toHaveBeenCalledTimes(1);
        expect(tip.hasAttribute("hidden")).toBe(false);
        wired.dispose();
    });

    test("the trigger element itself, with no id, is wired the same (tasks.md P85-T10)", () => {
        const button = document.body.appendChild(document.createElement("button"));
        const tip = document.body.appendChild(document.createElement("div"));
        const wired = attach(tip, button);
        pointer(button, "pointerenter");
        expect(tip.hidden).toBe(false);
        wired.destroy();
    });

    test("a trigger id that names nothing gives a controller that does nothing", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const wired = attach(document.createElement("div"), "nothing");
        expect(() => {
            wired.destroy();
            wired.dispose();
        }).not.toThrow();
        warn.mockRestore();
    });
});

describe("revealWhenCompact", () => {
    test("reveals only while the rail is compact, and never to assistive technology", async () => {
        document.body.innerHTML =
            '<nav class="rail-nav" data-state="expanded"><a href="/x">X</a><div aria-hidden="true">X</div></nav>';
        const link = document.querySelector("a")!;
        const tip = document.querySelector<HTMLElement>("nav > div")!;
        const nav = document.querySelector("nav")!;
        const wired = revealWhenCompact(link, tip);
        // jsdom decides :focus-visible from the last interaction, and releases differ: say it was the keyboard.
        document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
        link.focus();
        expect(tip.hidden).toBe(true);
        nav.setAttribute("data-state", "compact");
        await Promise.resolve();
        expect(tip.hidden).toBe(false);
        expect(tip.getAttribute("aria-hidden")).toBe("true");
        nav.setAttribute("data-state", "expanded");
        await Promise.resolve();
        expect(tip.hidden).toBe(true);
        wired.destroy();
    });

    test("outside a rail it stays hidden", () => {
        document.body.innerHTML = '<a href="/x">X</a><div>X</div>';
        const tip = document.querySelector<HTMLElement>("div")!;
        const wired = revealWhenCompact(document.querySelector("a")!, tip);
        document.querySelector("a")!.focus();
        expect(tip.hidden).toBe(true);
        wired.destroy();
    });
});

describe("railController", () => {
    const markup = (state: string) =>
        `<nav class="rail-nav" data-state="${state}"><button class="rail-nav-toggle" data-expand-label="Expand" data-collapse-label="Collapse"><span class="rail-nav-toggle-label"></span></button><div class="tooltip rail-nav-tooltip" aria-hidden="true"></div><a class="rail-link" href="/x">X</a><div class="tooltip rail-link-tooltip" aria-hidden="true">X</div></nav>`;

    test("the button folds and expands, renames itself and reports it; links reveal when compact", async () => {
        document.body.innerHTML = markup("expanded");
        const nav = document.querySelector("nav")!;
        const button = document.querySelector("button")!;
        const link = document.querySelector("a")!;
        const tip = link.nextElementSibling as HTMLElement;
        const changes: boolean[] = [];
        const rail = railController(nav, { onChange: (expanded) => changes.push(expanded) });
        expect(button.textContent).toBe("Collapse");
        button.click();
        expect(nav.getAttribute("data-state")).toBe("compact");
        expect(button.textContent).toBe("Expand");
        expect(button.nextElementSibling!.textContent).toBe("Expand");
        // jsdom decides :focus-visible from the last interaction, and releases differ: say it was the keyboard.
        document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
        link.focus();
        expect(tip.hidden).toBe(false);
        rail.setExpanded(true);
        await Promise.resolve();
        expect(tip.hidden).toBe(true);
        expect(changes).toEqual([false]);
        rail.destroy();
        button.click();
        expect(nav.getAttribute("data-state")).toBe("expanded");
    });

    test("a rail with no fold button, and a link with no tooltip, are left alone", () => {
        document.body.innerHTML =
            '<nav class="rail-nav" data-state="compact"><a class="rail-link" href="/x">X</a></nav>';
        const rail = railController(document.querySelector("nav")!);
        expect(() => {
            rail.setExpanded(true);
            rail.destroy();
        }).not.toThrow();
    });

    test("a button without its two names keeps its text", () => {
        document.body.innerHTML =
            '<nav class="rail-nav"><button class="rail-nav-toggle">Fold</button></nav>';
        const rail = railController(document.querySelector("nav")!);
        document.querySelector("button")!.click();
        expect(document.querySelector("button")!.textContent).toBe("Fold");
        rail.destroy();
    });
});

describe("rail wiring at its edges", () => {
    test("a rail that is left and entered again is watched once", () => {
        document.body.innerHTML =
            '<nav class="rail-nav" data-state="compact"><a href="/x">X</a></nav><div aria-hidden="true">X</div>';
        const link = document.querySelector("a")!;
        const tip = document.querySelector<HTMLElement>("body > div")!;
        const wired = revealWhenCompact(link, tip);
        pointer(link, "pointerenter");
        expect(tip.hidden).toBe(false);
        pointer(link, "pointerleave");
        vi.advanceTimersByTime(TOOLTIP_LEAVE_MS);
        document.body.appendChild(link);
        pointer(link, "pointerenter");
        expect(tip.hidden).toBe(true);
        wired.destroy();
    });

    test("a button with no label span and no tooltip folds all the same", () => {
        document.body.innerHTML =
            '<nav class="rail-nav"><button class="rail-nav-toggle" data-expand-label="Expand" data-collapse-label="Collapse">M</button></nav>';
        const nav = document.querySelector("nav")!;
        const rail = railController(nav);
        document.querySelector("button")!.click();
        expect(nav.getAttribute("data-state")).toBe("compact");
        expect(document.querySelector("button")!.textContent).toBe("M");
        rail.destroy();
    });
});
