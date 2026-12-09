import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { QuickExitLink } from "./quick-exit-link.js";
import { exitNavigation } from "../lib/quick-exit.js";

if (!customElements.get("lily-quick-exit-link")) {
    customElements.define("lily-quick-exit-link", QuickExitLink);
}

const replace = vi.fn();
beforeEach(() => {
    replace.mockReset();
    vi.spyOn(exitNavigation, "replace").mockImplementation(replace);
});
afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
});

const shift = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }));

describe("QuickExitLink", () => {
    test("renders one link to the safe page that tells the safe site nothing", () => {
        document.body.innerHTML =
            '<lily-quick-exit-link class="extra" href="/safe" data-x="1">Exit this page</lily-quick-exit-link>';
        const link = document.querySelector("a")!;
        expect(link.className).toBe("quick-exit-link extra");
        expect(link.getAttribute("href")).toBe("/safe");
        expect(link.getAttribute("rel")).toBe("nofollow noreferrer");
        expect(link.getAttribute("data-x")).toBe("1");
        expect(link.textContent).toBe("Exit this page");
        expect(link.hasAttribute("aria-label")).toBe(false);
    });

    test("activating it calls onExit and dispatches exit, then replaces the history entry", () => {
        document.body.innerHTML = '<lily-quick-exit-link href="/safe">Exit</lily-quick-exit-link>';
        const host = document.querySelector<QuickExitLink>("lily-quick-exit-link")!;
        const order: string[] = [];
        replace.mockImplementation(() => order.push("replace"));
        host.onExit = () => order.push("onExit");
        host.addEventListener("exit", () => order.push("event"));
        const click = new MouseEvent("click", { bubbles: true, cancelable: true });
        document.querySelector("a")!.dispatchEvent(click);
        expect(click.defaultPrevented).toBe(true);
        expect(replace).toHaveBeenCalledWith("/safe");
        expect(order).toEqual(["onExit", "event", "replace"]);
    });

    test("Shift three times leaves; another key in between does not", () => {
        document.body.innerHTML = '<lily-quick-exit-link href="/safe">Exit</lily-quick-exit-link>';
        shift();
        shift();
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
        shift();
        expect(replace).not.toHaveBeenCalled();
        shift();
        shift();
        expect(replace).toHaveBeenCalledWith("/safe");
    });

    test("no-shortcut turns Shift off, and a removed link stops listening", () => {
        document.body.innerHTML =
            '<lily-quick-exit-link href="/safe" no-shortcut>Exit</lily-quick-exit-link>';
        shift();
        shift();
        shift();
        expect(replace).not.toHaveBeenCalled();
        const host = document.querySelector("lily-quick-exit-link")!;
        host.removeAttribute("no-shortcut");
        host.remove();
        shift();
        shift();
        shift();
        expect(replace).not.toHaveBeenCalled();
    });

    test("label sets aria-label and follows a change", () => {
        document.body.innerHTML =
            '<lily-quick-exit-link href="/safe" label="Leave">Exit</lily-quick-exit-link>';
        const host = document.querySelector("lily-quick-exit-link")!;
        expect(document.querySelector("a")!.getAttribute("aria-label")).toBe("Leave");
        host.setAttribute("label", "Leave now");
        expect(document.querySelector("a")!.getAttribute("aria-label")).toBe("Leave now");
        host.removeAttribute("label");
        expect(document.querySelector("a")!.hasAttribute("aria-label")).toBe(false);
    });
});
