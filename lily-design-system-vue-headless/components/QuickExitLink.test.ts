import { cleanup, fireEvent, render, screen } from "@testing-library/vue";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import Subject from "./QuickExitLink.vue";
import { exitNavigation } from "./quick-exit";

const replace = vi.fn();
beforeEach(() => {
    replace.mockReset();
    vi.spyOn(exitNavigation, "replace").mockImplementation(replace);
});
afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
});

const shift = () => fireEvent.keyDown(document, { key: "Shift" });

describe("QuickExitLink", () => {
    test("renders one link to the safe page, named by its text, that tells the safe site nothing", () => {
        render(Subject, {
            props: { href: "https://example.org/" },
            slots: { default: "Exit this page" },
        });
        const link = screen.getByRole("link", { name: "Exit this page" });
        expect(link.getAttribute("href")).toBe("https://example.org/");
        expect(link.getAttribute("rel")).toBe("nofollow noreferrer");
        expect(link.getAttribute("class")).toContain("quick-exit-link");
    });

    test("activating it calls onExit, then replaces the history entry", async () => {
        const order: string[] = [];
        replace.mockImplementation(() => order.push("replace"));
        render(Subject, {
            props: { href: "/safe", onExit: () => order.push("onExit") },
            slots: { default: "Exit" },
        });
        const click = new MouseEvent("click", { bubbles: true, cancelable: true });
        screen.getByRole("link").dispatchEvent(click);
        expect(click.defaultPrevented).toBe(true);
        expect(replace).toHaveBeenCalledWith("/safe");
        expect(order).toEqual(["onExit", "replace"]);
    });

    test("Shift three times leaves; another key in between does not", async () => {
        render(Subject, { props: { href: "/safe" }, slots: { default: "Exit" } });
        await shift();
        await shift();
        await fireEvent.keyDown(document, { key: "a" });
        await shift();
        expect(replace).not.toHaveBeenCalled();
        await shift();
        await shift();
        expect(replace).toHaveBeenCalledWith("/safe");
    });

    test("with shortcut off, Shift does nothing", async () => {
        render(Subject, { props: { href: "/safe", shortcut: false }, slots: { default: "Exit" } });
        await shift();
        await shift();
        await shift();
        expect(replace).not.toHaveBeenCalled();
    });

    test("the shortcut stops listening when the link is removed", async () => {
        const { unmount } = render(Subject, {
            props: { href: "/safe" },
            slots: { default: "Exit" },
        });
        unmount();
        await shift();
        await shift();
        await shift();
        expect(replace).not.toHaveBeenCalled();
    });

    test("label sets aria-label, and other attributes pass through", () => {
        render(Subject, {
            props: { href: "/safe", label: "Leave this site now" },
            attrs: { id: "exit" },
            slots: { default: "Exit" },
        });
        expect(screen.getByRole("link", { name: "Leave this site now" }).id).toBe("exit");
    });
});
