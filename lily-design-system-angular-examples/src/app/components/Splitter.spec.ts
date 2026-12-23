import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { Splitter } from "./Splitter";

describe("Splitter", () => {
    test("renders the div root with the base class", () => {
        const fixture = TestBed.createComponent(Splitter);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.splitter");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(Splitter);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.splitter");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });
});

test("clamps the initial position and reports one commit per effective key press", () => {
    const fixture = TestBed.createComponent(Splitter);
    for (const [name, value] of Object.entries({
        label: "Resize",
        value: 120,
        min: 10,
        max: 80,
        unitSize: 2,
        step: 5,
    }))
        fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    const bar = fixture.nativeElement.querySelector(".splitter") as HTMLElement;
    const commits: number[] = [];
    bar.addEventListener("splitter-commit", (event) =>
        commits.push((event as CustomEvent).detail.value),
    );
    const key = (key: string, repeat = false) =>
        bar.dispatchEvent(
            new KeyboardEvent("keydown", { key, repeat, bubbles: true, cancelable: true }),
        );
    expect(bar.getAttribute("aria-valuenow")).toBe("80");
    expect(bar.style.getPropertyValue("--splitter-position")).toBe("160px");
    key("ArrowRight");
    key("ArrowLeft");
    expect(bar.style.getPropertyValue("--splitter-position")).toBe("150px");
    key("Enter");
    key("Enter", true);
    expect(bar.getAttribute("aria-valuenow")).toBe("10");
    key("Enter");
    expect(bar.getAttribute("aria-valuenow")).toBe("75");
    expect(commits).toEqual([75, 10, 75]);
});
