import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";
import { RoadmapExample } from "./examples/roadmap.component";

describe("the roadmap example", () => {
    test("edits product details, keeps the retired family, and stages only what changed", async () => {
        const fixture = TestBed.createComponent(RoadmapExample);
        fixture.detectChanges();
        const root: HTMLElement = fixture.nativeElement;
        const button = (text: string) =>
            [...root.querySelectorAll("button")].find((b) => b.textContent!.trim() === text)!;
        button("Edit product details").click();
        fixture.detectChanges();
        await fixture.whenStable();
        const family = root.querySelector<HTMLSelectElement>(
            ".record-editor-field[data-key=family] select",
        )!;
        expect(family.selectedOptions[0].textContent!.trim()).toBe(
            "A family no longer listed (retired-family)",
        );
        const betsi = [...root.querySelectorAll("label")].find(
            (l) => l.textContent!.trim() === "Betsi Cadwaladr",
        )!;
        betsi.querySelector("input")!.click();
        fixture.detectChanges();
        button("Done").click();
        fixture.detectChanges();
        expect(root.querySelector("output")!.textContent).toBe(
            JSON.stringify({ organisations: "betsi-cadwaladr\ncardiff-and-vale" }),
        );
    });
});
