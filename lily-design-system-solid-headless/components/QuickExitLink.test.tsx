import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import Subject from "./QuickExitLink";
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
        render(() => <Subject href="https://example.org/">Exit this page</Subject>);
        const link = screen.getByRole("link", { name: "Exit this page" });
        expect(link.getAttribute("href")).toBe("https://example.org/");
        expect(link.getAttribute("rel")).toBe("nofollow noreferrer");
        expect(link.getAttribute("class")).toContain("quick-exit-link");
    });

    test("activating it calls onExit, then replaces the history entry", async () => {
        const order: string[] = [];
        replace.mockImplementation(() => order.push("replace"));
        render(() => (
            <Subject
                href="/safe"
                onExit={() => order.push("onExit")}
            >
                Exit
            </Subject>
        ));
        const click = new MouseEvent("click", { bubbles: true, cancelable: true });
        screen.getByRole("link").dispatchEvent(click);
        expect(click.defaultPrevented).toBe(true);
        expect(replace).toHaveBeenCalledWith("/safe");
        expect(order).toEqual(["onExit", "replace"]);
    });

    test("Shift three times leaves; another key in between does not", async () => {
        render(() => <Subject href="/safe">Exit</Subject>);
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
        render(() => (
            <Subject
                href="/safe"
                shortcut={false}
            >
                Exit
            </Subject>
        ));
        await shift();
        await shift();
        await shift();
        expect(replace).not.toHaveBeenCalled();
    });

    test("the shortcut stops listening when the link is removed", async () => {
        const { unmount } = render(() => <Subject href="/safe">Exit</Subject>);
        unmount();
        await shift();
        await shift();
        await shift();
        expect(replace).not.toHaveBeenCalled();
    });

    test("label sets aria-label, and other attributes pass through", () => {
        render(() => (
            <Subject
                href="/safe"
                label="Leave this site now"
                id="exit"
            >
                Exit
            </Subject>
        ));
        expect(screen.getByRole("link", { name: "Leave this site now" }).id).toBe("exit");
    });
});
