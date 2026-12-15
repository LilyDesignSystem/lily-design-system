import { afterEach, describe, expect, test } from "vitest";
import { mountRoadmap } from "./examples/roadmap.js";

afterEach(() => {
    document.body.innerHTML = "";
});

describe("the roadmap example", () => {
    test("edits product details, keeps the retired family, and stages only what changed", () => {
        mountRoadmap(document.body);
        const button = (text: string) =>
            [...document.querySelectorAll("button")].find((b) => b.textContent!.trim() === text)!;
        button("Edit product details").click();
        expect(document.querySelector("dialog")!.open).toBe(true);
        const family = document.querySelector<HTMLSelectElement>(
            ".record-editor-field[data-key=family] select",
        )!;
        expect(family.selectedOptions[0].textContent).toBe(
            "A family no longer listed (retired-family)",
        );
        const betsi = [...document.querySelectorAll("label")].find(
            (l) => l.textContent!.trim() === "Betsi Cadwaladr",
        )!;
        betsi.querySelector("input")!.click();
        button("Done").click();
        expect(document.querySelector("output")!.textContent).toBe(
            JSON.stringify({ organisations: "betsi-cadwaladr\ncardiff-and-vale" }),
        );
        expect(document.querySelector("dialog")!.open).toBe(false);
    });
});
