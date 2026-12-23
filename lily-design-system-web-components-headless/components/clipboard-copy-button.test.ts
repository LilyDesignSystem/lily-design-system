import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { ClipboardCopyButton } from "./clipboard-copy-button.js";

if (!customElements.get("lily-clipboard-copy-button")) {
    customElements.define("lily-clipboard-copy-button", ClipboardCopyButton);
}

function flush(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 0));
}

beforeEach(() => {
    Object.defineProperty(navigator, "clipboard", {
        value: { writeText: vi.fn().mockResolvedValue(undefined) },
        configurable: true,
    });
});

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("ClipboardCopyButton", () => {
    test("Enter and Space each copy once without moving focus or changing the name", async () => {
        const host = render(
            '<lily-clipboard-copy-button label="Copy" text="sample"></lily-clipboard-copy-button>',
        );
        const button = host.querySelector("button")!;
        const user = userEvent.setup();
        const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
        await user.tab();
        expect(document.activeElement).toBe(button);
        await user.keyboard("{Enter}");
        expect(write).toHaveBeenCalledOnce();
        await user.keyboard(" ");
        expect(write.mock.calls).toEqual([["sample"], ["sample"]]);
        expect(document.activeElement).toBe(button);
        expect(button.getAttribute("aria-label")).toBe("Copy");
        write.mockRestore();
    });

    test("live disabled attributes and cancelled clicks prevent copying", async () => {
        const host = render(
            '<lily-clipboard-copy-button label="Copy" text="example"></lily-clipboard-copy-button>',
        );
        const button = host.querySelector("button")!;
        host.setAttribute("disabled", "");
        expect(button.disabled).toBe(true);
        button.click();
        host.removeAttribute("disabled");
        host.setAttribute("aria-disabled", "true");
        button.click();
        host.removeAttribute("aria-disabled");
        button.addEventListener("click", (event) => event.preventDefault(), {
            capture: true,
            once: true,
        });
        button.click();
        expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
        button.click();
        await flush();
        expect(navigator.clipboard.writeText).toHaveBeenCalledOnce();
        host.remove();
        expect(button.dataset.copied).toBe("false");
    });

    function pendingCopy(duration = 2000) {
        let resolve!: (value: string) => void;
        const pending = new Promise<string>((r) => {
            resolve = r;
        });
        const copy = vi
            .fn<() => string | Promise<string>>(() => "new")
            .mockReturnValueOnce(pending);
        const failed = vi.fn();
        const done = vi.fn();
        const fallback = document.createElement("input");
        const select = vi.spyOn(fallback, "select");
        const write = vi.mocked(navigator.clipboard.writeText);
        const host = render(
            `<lily-clipboard-copy-button label="Copy"></lily-clipboard-copy-button>`,
        ) as ClipboardCopyButton;
        host.copy = copy;
        host.fallback = fallback;
        host.setAttribute("duration", String(duration));
        host.addEventListener("lily-success", done);
        host.addEventListener("lily-error", failed);
        const unmount = () => host.remove();
        const button = host.querySelector("button")!;
        return { button, resolve, write, copy, failed, done, select, unmount };
    }

    test("only the latest provider writes, with synchronous text sent during the click", async () => {
        const { button, write, resolve, done } = pendingCopy();
        button.click();
        button.click();
        expect(write).toHaveBeenCalledWith("new");
        resolve("old");
        await new Promise((r) => setTimeout(r, 0));
        expect(write).toHaveBeenCalledTimes(1);
        expect(done).toHaveBeenCalledOnce();
    });

    test("unmounting during a provider prevents a late write or callback", async () => {
        const { button, resolve, write, failed, done, unmount } = pendingCopy();
        button.click();
        unmount();
        resolve("old");
        await new Promise((r) => setTimeout(r, 0));
        expect(write).not.toHaveBeenCalled();
        expect(done).not.toHaveBeenCalled();
        expect(failed).not.toHaveBeenCalled();
    });

    test("a stale rejected write cannot select the fallback or report an error", async () => {
        const { button, write, resolve, done, failed, select } = pendingCopy();
        let reject!: (error: Error) => void;
        write.mockImplementationOnce(
            () =>
                new Promise<void>((_, r) => {
                    reject = r;
                }),
        );
        button.click();
        resolve("old");
        await new Promise((r) => setTimeout(r, 0));
        button.click();
        reject(new Error("late"));
        await new Promise((r) => setTimeout(r, 0));
        expect(done).toHaveBeenCalledOnce();
        expect(failed).not.toHaveBeenCalled();
        expect(select).not.toHaveBeenCalled();
    });

    test("invalid feedback duration fails before requesting or writing text", async () => {
        const { button, copy, write, failed, done } = pendingCopy(Infinity);
        button.click();
        await new Promise((r) => setTimeout(r, 0));
        expect(copy).not.toHaveBeenCalled();
        expect(write).not.toHaveBeenCalled();
        expect(failed).toHaveBeenCalledOnce();
        expect(done).not.toHaveBeenCalled();
    });

    test("reconnecting invalidates the previous button lifetime", async () => {
        const { button, write, resolve, done } = pendingCopy();
        const host = button.parentElement!;
        button.click();
        host.remove();
        document.body.append(host);
        resolve("old");
        await flush();
        expect(write).not.toHaveBeenCalled();
        button.click();
        await flush();
        expect(done).toHaveBeenCalledOnce();
        host.remove();
        document.body.append(host);
        expect(button.getAttribute("data-copied")).toBe("false");
        button.setAttribute("aria-disabled", "true");
        button.click();
        await flush();
        expect(write).toHaveBeenCalledOnce();
    });

    test("starts with data-copied=false", () => {
        const host = render(
            '<lily-clipboard-copy-button text="hi" label="Copy"></lily-clipboard-copy-button>',
        );

        expect(host.querySelector("button")!.getAttribute("data-copied")).toBe("false");
    });

    test("copies text via navigator.clipboard.writeText and sets data-copied=true", async () => {
        const host = render(
            '<lily-clipboard-copy-button text="hello" label="Copy"></lily-clipboard-copy-button>',
        );
        const button = host.querySelector("button") as HTMLButtonElement;

        button.click();
        await flush();

        expect(navigator.clipboard.writeText).toHaveBeenCalledWith("hello");
        expect(button.getAttribute("data-copied")).toBe("true");
    });

    test("dispatches lily-success after a successful copy", async () => {
        const host = render(
            '<lily-clipboard-copy-button text="hello" label="Copy"></lily-clipboard-copy-button>',
        );
        const button = host.querySelector("button") as HTMLButtonElement;
        const handler = vi.fn();
        host.addEventListener("lily-success", handler);

        button.click();
        await flush();

        expect(handler).toHaveBeenCalled();
    });

    test("resets data-copied back to false after 2 seconds", async () => {
        vi.useFakeTimers();
        try {
            const host = render(
                '<lily-clipboard-copy-button text="hello" label="Copy"></lily-clipboard-copy-button>',
            );
            const button = host.querySelector("button") as HTMLButtonElement;

            button.click();
            await vi.advanceTimersByTimeAsync(0);
            expect(button.getAttribute("data-copied")).toBe("true");

            await vi.advanceTimersByTimeAsync(2000);
            expect(button.getAttribute("data-copied")).toBe("false");
        } finally {
            vi.useRealTimers();
        }
    });

    test("dispatches lily-error when the copy rejects", async () => {
        Object.defineProperty(navigator, "clipboard", {
            value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
            configurable: true,
        });
        const host = render(
            '<lily-clipboard-copy-button text="hello" label="Copy"></lily-clipboard-copy-button>',
        );
        const button = host.querySelector("button") as HTMLButtonElement;
        const handler = vi.fn();
        host.addEventListener("lily-error", handler);

        button.click();
        await flush();

        expect(handler).toHaveBeenCalled();
    });

    test("uses label as the accessible name", () => {
        const host = render(
            '<lily-clipboard-copy-button text="hi" label="Copy link"></lily-clipboard-copy-button>',
        );

        expect(host.querySelector("button")!.getAttribute("aria-label")).toBe("Copy link");
    });
});

describe("ClipboardCopyButton follows its attributes (P50-T28)", () => {
    test("shows a change to label and class", () => {
        const host = render(
            '<lily-clipboard-copy-button text="x" label="Old">Copy</lily-clipboard-copy-button>',
        );
        host.setAttribute("label", "New");
        host.setAttribute("class", "wide");
        const button = host.querySelector("button") as HTMLButtonElement;
        expect(button.getAttribute("aria-label")).toBe("New");
        expect(button.className).toBe("clipboard-copy-button wide");
        host.removeAttribute("label");
        expect(button.hasAttribute("aria-label")).toBe(false);
    });
});
