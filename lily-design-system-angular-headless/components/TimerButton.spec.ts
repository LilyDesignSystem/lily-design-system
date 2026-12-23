import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { PLATFORM_ID } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { TimerButton } from "./TimerButton";

function make(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(TimerButton);
    for (const [key, value] of Object.entries({ label: "Continue", duration: 3, ...inputs }))
        fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture;
}

describe("TimerButton", () => {
    test("renders the root with the base class and the className input", () => {
        const el = make({ className: "extra" }).nativeElement.querySelector("button.timer-button");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    const started = async (inputs: Record<string, unknown> = {}) => {
        const fixture = make(inputs);
        await vi.advanceTimersByTimeAsync(0);
        fixture.detectChanges();
        return fixture;
    };

    test("counts down, then fires once", async () => {
        const fixture = await started();
        let fired = 0;
        fixture.componentInstance.fired.subscribe(() => fired++);
        const button = fixture.nativeElement.querySelector("button");
        expect(button.getAttribute("aria-live")).toBe("polite");
        expect(button.getAttribute("data-remaining-seconds")).toBe("3");
        await vi.advanceTimersByTimeAsync(1000);
        fixture.detectChanges();
        expect(button.getAttribute("data-remaining-seconds")).toBe("2");
        await vi.advanceTimersByTimeAsync(5000);
        expect(fired).toBe(1);
    });

    test("pressing fires at once, and the countdown does not fire again", async () => {
        const fixture = await started();
        let fired = 0;
        fixture.componentInstance.fired.subscribe(() => fired++);
        fixture.nativeElement.querySelector("button").click();
        await vi.advanceTimersByTimeAsync(5000);
        expect(fired).toBe(1);
    });

    test("disabled has no countdown", async () => {
        const fixture = await started({ disabled: true });
        let fired = 0;
        fixture.componentInstance.fired.subscribe(() => fired++);
        expect(fixture.nativeElement.querySelector("button").disabled).toBe(true);
        await vi.advanceTimersByTimeAsync(5000);
        expect(fired).toBe(0);
    });

    test("prerendering does not count down", async () => {
        TestBed.configureTestingModule({
            providers: [{ provide: PLATFORM_ID, useValue: "server" }],
        });
        const fixture = make();
        await vi.advanceTimersByTimeAsync(0);
        let fired = 0;
        fixture.componentInstance.fired.subscribe(() => fired++);
        await vi.advanceTimersByTimeAsync(5000);
        expect(fired).toBe(0);
    });

    test("destroying it stops the countdown", async () => {
        const fixture = await started();
        let fired = 0;
        fixture.componentInstance.fired.subscribe(() => fired++);
        fixture.destroy();
        await vi.advanceTimersByTimeAsync(5000);
        expect(fired).toBe(0);
    });
    test("fractional seconds are rounded only for display and a new label preserves the deadline", async () => {
        const fixture = await started({ duration: 1.25 });
        const fired = vi.fn();
        fixture.componentInstance.fired.subscribe(fired);
        const button = fixture.nativeElement.querySelector("button");
        expect(button.getAttribute("data-remaining-seconds")).toBe("2");
        await vi.advanceTimersByTimeAsync(250);
        fixture.componentRef.setInput("label", "Updated");
        fixture.detectChanges();
        expect(button.getAttribute("data-remaining-seconds")).toBe("1");
        await vi.advanceTimersByTimeAsync(999);
        expect(fired).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(1);
        expect(fired).toHaveBeenCalledOnce();
    });
    test("a disabled fieldset cancels the timer and re-enabling starts a full countdown", async () => {
        const fired = vi.fn();
        const fixture = TestBed.createComponent(TimerButton);
        fixture.componentRef.setInput("label", "Continue");
        fixture.componentRef.setInput("duration", 1);
        const fieldset = document.createElement("fieldset");
        fixture.nativeElement.before(fieldset);
        fieldset.appendChild(fixture.nativeElement);
        fixture.componentInstance.fired.subscribe(fired);
        fixture.detectChanges();
        const button = fixture.nativeElement.querySelector("button");
        await vi.advanceTimersByTimeAsync(500);
        fieldset.disabled = true;
        await Promise.resolve();
        button.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        await vi.advanceTimersByTimeAsync(1500);
        expect(fired).not.toHaveBeenCalled();
        fieldset.disabled = false;
        await Promise.resolve();
        await vi.advanceTimersByTimeAsync(999);
        expect(fired).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(1);
        expect(fired).toHaveBeenCalledOnce();
        fieldset.remove();
    });
});
