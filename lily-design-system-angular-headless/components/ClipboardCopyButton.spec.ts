import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { TestBed } from "@angular/core/testing";

import { ClipboardCopyButton } from "./ClipboardCopyButton";

function make(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(ClipboardCopyButton);
    for (const [key, value] of Object.entries({ text: "copy me", label: "Copy", ...inputs }))
        fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture;
}

describe("ClipboardCopyButton", () => {
    test("Enter and Space each copy once without moving focus or changing the name", async () => {
        const fixture = make({ text: "sample" });
        const button = fixture.nativeElement.querySelector("button") as HTMLButtonElement;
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

    test("live native and focusable disabled states prevent requesting text", async () => {
        const copy = vi.fn(() => "sample");
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        const fixture = make({ copy, disabled: true });
        const button = fixture.nativeElement.querySelector("button") as HTMLButtonElement;
        expect(button.disabled).toBe(true);
        button.click();
        fixture.componentRef.setInput("disabled", false);
        fixture.componentRef.setInput("aria-disabled", "true");
        fixture.detectChanges();
        expect(button.disabled).toBe(false);
        expect(button.getAttribute("aria-disabled")).toBe("true");
        button.click();
        expect(copy).not.toHaveBeenCalled();
        fixture.componentRef.setInput("aria-disabled", "false");
        fixture.detectChanges();
        button.click();
        await fixture.whenStable();
        expect(writeText).toHaveBeenCalledWith("sample");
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
        const write = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal("navigator", { clipboard: { writeText: write } });
        const fixture = make({ copy, fallback, duration });
        fixture.componentInstance.copyError.subscribe(failed);
        fixture.componentInstance.copySuccess.subscribe(done);
        const unmount = () => fixture.destroy();
        const button = fixture.nativeElement.querySelector("button") as HTMLButtonElement;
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

    test("renders the root with the base class and the className input", () => {
        const el = make({ className: "extra" }).nativeElement.querySelector(
            "button.clipboard-copy-button",
        );
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    test("a copy writes the text, reports, and marks data-copied for two seconds", async () => {
        vi.useFakeTimers();
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        const fixture = make();
        let success = 0;
        fixture.componentInstance.copySuccess.subscribe(() => success++);
        const button = fixture.nativeElement.querySelector("button");
        expect(button.getAttribute("type")).toBe("button");
        expect(button.getAttribute("data-copied")).toBe("false");
        button.click();
        await vi.advanceTimersByTimeAsync(0);
        fixture.detectChanges();
        expect(writeText).toHaveBeenCalledWith("copy me");
        expect(success).toBe(1);
        expect(button.getAttribute("data-copied")).toBe("true");
        await vi.advanceTimersByTimeAsync(2000);
        fixture.detectChanges();
        expect(button.getAttribute("data-copied")).toBe("false");
    });

    test("a refused copy reports the error and marks nothing", async () => {
        const failure = new Error("denied");
        vi.stubGlobal("navigator", {
            clipboard: { writeText: vi.fn().mockRejectedValue(failure) },
        });
        const fixture = make();
        const errors: unknown[] = [];
        fixture.componentInstance.copyError.subscribe((error: unknown) => errors.push(error));
        const button = fixture.nativeElement.querySelector("button");
        button.click();
        await new Promise((resolve) => setTimeout(resolve));
        fixture.detectChanges();
        expect(errors).toEqual([failure]);
        expect(button.getAttribute("data-copied")).toBe("false");
    });
});
