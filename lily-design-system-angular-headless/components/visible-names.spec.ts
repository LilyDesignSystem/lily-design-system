// Visible names from the Roadmaps integration (tasks.md P85-T6, findings 29 and 34): an empty label renders no aria-label,
// so a <label for>, a heading (aria-labelledby) or a caption names the element, and a checkbox named by its <label for>
// gives no missing-name warning.
import { afterEach, describe, expect, test, vi } from "vitest";
import { TestBed } from "@angular/core/testing";
import { CheckboxInput } from "./CheckboxInput";

afterEach(() => {
    document.querySelectorAll("label[data-visible]").forEach((label) => label.remove());
    vi.restoreAllMocks();
});

describe("visible names (P85-T6)", () => {
    test("CheckboxInput named by its <label for> gives no missing-name warning", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const label = document.createElement("label");
        label.htmlFor = "consent";
        label.dataset["visible"] = "";
        label.textContent = "Cytuno / Agree";
        document.body.append(label);
        const fixture = TestBed.createComponent(CheckboxInput);
        fixture.componentRef.setInput("id", "consent");
        document.body.append(fixture.nativeElement);
        fixture.detectChanges();
        expect(warn.mock.calls.flat().join(" ")).not.toContain("no accessible name");
        expect(fixture.nativeElement.querySelector("input").hasAttribute("aria-label")).toBe(false);
        fixture.nativeElement.remove();
    });
});
