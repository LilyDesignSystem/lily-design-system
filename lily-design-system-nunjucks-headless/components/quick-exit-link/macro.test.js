// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from "vitest";
import { render } from "../../test/render.js";
import { attach, autoInit, exitNavigation } from "./quick-exit-link.js";

afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
});

describe("quickExitLink", () => {
    it("renders one link to the safe page that tells it nothing", () => {
        const { document } = render("quick-exit-link", { href: "/safe", text: "Exit this page" });
        const el = document.querySelector("a.quick-exit-link");
        expect(el.getAttribute("href")).toBe("/safe");
        expect(el.getAttribute("rel")).toBe("nofollow noreferrer");
        expect(el.hasAttribute("data-lily-quick-exit")).toBe(true);
        expect(el.hasAttribute("data-no-shortcut")).toBe(false);
        expect(el.textContent.trim()).toBe("Exit this page");
    });

    it("sets aria-label, classes and data-no-shortcut when asked", () => {
        const { document } = render("quick-exit-link", {
            href: "/safe",
            text: "x",
            label: "Leave now",
            classes: "extra",
            shortcut: false,
        });
        const el = document.querySelector("a.quick-exit-link.extra");
        expect(el.getAttribute("aria-label")).toBe("Leave now");
        expect(el.hasAttribute("data-no-shortcut")).toBe(true);
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("quick-exit-link", { href: "/safe", text: "x" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});

describe("quick-exit-link.js", () => {
    const shift = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }));

    it("leaves on click, dispatching exit first, and on Shift three times", () => {
        const order = [];
        vi.spyOn(exitNavigation, "replace").mockImplementation((href) =>
            order.push("replace " + href),
        );
        document.body.innerHTML = render("quick-exit-link", { href: "/safe", text: "Exit" }).html;
        const [wired] = autoInit();
        const link = document.querySelector("a");
        link.addEventListener("exit", () => order.push("exit"));
        const click = new MouseEvent("click", { bubbles: true, cancelable: true });
        link.dispatchEvent(click);
        expect(click.defaultPrevented).toBe(true);
        expect(order).toEqual(["exit", "replace /safe"]);
        shift();
        shift();
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
        shift();
        expect(order).toHaveLength(2);
        shift();
        shift();
        expect(order).toHaveLength(4);
        wired.destroy();
        link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        shift();
        shift();
        shift();
        expect(order).toHaveLength(4);
    });

    it("only the first link listens for Shift, and data-no-shortcut turns it off", () => {
        const replace = vi.spyOn(exitNavigation, "replace").mockImplementation(() => {});
        document.body.innerHTML =
            '<a data-lily-quick-exit data-no-shortcut href="/a">A</a><a data-lily-quick-exit href="/b">B</a><a data-lily-quick-exit href="/c">C</a>';
        autoInit();
        shift();
        shift();
        shift();
        expect(replace).toHaveBeenCalledTimes(1);
        expect(replace).toHaveBeenCalledWith("/b");
        const solo = document.createElement("a");
        solo.setAttribute("href", "/d");
        attach(solo, { shortcut: false }).destroy();
    });
});
