import { render, screen } from "@solidjs/testing-library";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./ClipboardCopyButton";

// Helper: mock navigator.clipboard.writeText for the duration of a test.
function mockClipboard(impl?: (text: string) => Promise<void>) {
    const writeText = vi.fn<(text: string) => Promise<void>>(impl ?? (() => Promise.resolve()));
    Object.defineProperty(navigator, "clipboard", {
        value: { writeText },
        writable: true,
        configurable: true,
    });
    return writeText;
}

describe("ClipboardCopyButton", () => {
    test("Enter and Space each copy once without moving focus or changing the name", async () => {
        render(() => (
            <Subject
                label="Copy"
                text="sample"
            />
        ));
        const button = screen.getByRole("button");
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

    test("respects disabled state and lets the caller veto a copy", async () => {
        const write = mockClipboard();
        const onClick = vi
            .fn<(event: MouseEvent) => void>()
            .mockImplementationOnce((event) => event.preventDefault());
        render(() => (
            <Subject
                label="Copy"
                text="sample"
                onClick={onClick}
            />
        ));
        const button = screen.getByRole("button");
        button.setAttribute("aria-disabled", "true");
        button.click();
        expect(onClick).not.toHaveBeenCalled();
        button.removeAttribute("aria-disabled");
        button.click();
        expect(write).not.toHaveBeenCalled();
        button.click();
        await Promise.resolve();
        expect(onClick).toHaveBeenCalledTimes(2);
        expect(write).toHaveBeenCalledWith("sample");
    });

    test("a bound Solid click handler receives its data and can veto copying", () => {
        const write = mockClipboard();
        const handler = vi.fn((_: string, event: MouseEvent) => event.preventDefault());
        render(() => (
            <Subject
                label="Copy"
                text="sample"
                onClick={[handler, "bound"]}
            />
        ));
        screen.getByRole("button").click();
        expect(handler).toHaveBeenCalledWith("bound", expect.any(MouseEvent));
        expect(write).not.toHaveBeenCalled();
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
        const write = mockClipboard();
        const { unmount } = render(() => (
            <Subject
                label="Copy"
                copy={copy}
                onError={failed}
                onSuccess={done}
                fallback={fallback}
                duration={duration}
            />
        ));
        const button = screen.getByRole("button");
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

    test("renders as a button", () => {
        mockClipboard();
        render(() => (
            <Subject
                text="hello"
                label="Copy"
            />
        ));
        expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
    });

    test("has aria-label", () => {
        mockClipboard();
        render(() => (
            <Subject
                text="hello"
                label="Copy text"
            />
        ));
        expect(screen.getByRole("button").getAttribute("aria-label")).toBe("Copy text");
    });

    test("copies text to clipboard on click", async () => {
        const writeText = mockClipboard();
        const handleSuccess = vi.fn();
        render(() => (
            <Subject
                text="copied text"
                label="Copy"
                onSuccess={handleSuccess}
            />
        ));

        screen.getByRole("button").click();
        await vi.waitFor(() => {
            expect(writeText).toHaveBeenCalledWith("copied text");
        });
        await vi.waitFor(() => {
            expect(handleSuccess).toHaveBeenCalledOnce();
        });
    });

    test("sets data-copied on success", async () => {
        mockClipboard();
        render(() => (
            <Subject
                text="test"
                label="Copy"
            />
        ));
        const button = screen.getByRole("button");

        button.click();
        await vi.waitFor(() => {
            expect(button.getAttribute("data-copied")).toBe("true");
        });
    });

    test("calls onError on failure", async () => {
        const error = new Error("fail");
        mockClipboard(() => Promise.reject(error));

        const handleError = vi.fn();
        render(() => (
            <Subject
                text="test"
                label="Copy"
                onError={handleError}
            />
        ));

        screen.getByRole("button").click();
        await vi.waitFor(() => {
            expect(handleError).toHaveBeenCalledWith(error);
        });
    });

    test("is focusable via keyboard", async () => {
        mockClipboard();
        const user: UserEvent = userEvent.setup();
        render(() => (
            <Subject
                text="test"
                label="Copy"
            />
        ));
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole("button"));
    });

    test("passes through additional HTML attributes", () => {
        mockClipboard();
        render(() => (
            <Subject
                text="test"
                label="Copy"
                data-testid="clip"
            />
        ));
        expect(screen.getByTestId("clip")).toBeTruthy();
    });
});
