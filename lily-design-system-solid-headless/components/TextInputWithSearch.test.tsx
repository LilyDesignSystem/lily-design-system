import { render } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import type { Component as SolidComponent } from "solid-js";
import Component from "./TextInputWithSearch";

// Some tests leave a required word out, to show that nothing English fills it in.
const Subject = Component as SolidComponent<Record<string, unknown>>;

describe("TextInputWithSearch", () => {
    test("renders root element with canonical class", () => {
        const { container } = render(() => <Subject label="Demo" />);
        const el = container.querySelector(".text-input-with-search");
        expect(el).toBeTruthy();
        expect(el?.tagName.toLowerCase()).toBe("div");
    });

    test("appends className prop to root", () => {
        const { container } = render(() => (
            <Subject
                label="Demo"
                class="extra"
            />
        ));
        const el = container.querySelector(".text-input-with-search");
        expect(el?.className).toContain("text-input-with-search");
        expect(el?.className).toContain("extra");
    });
});

test("Enter and click validate the live query and leave cancelled or composing actions alone", () => {
    const searches: string[] = [];
    const search = (value: string) => {
        searches.push(value);
    };
    const { container } = render(() => (
        <Subject
            label="Site"
            inputLabel="Terms"
            searchLabel="Find"
            required
            onSearch={search}
        />
    ));
    const input = container.querySelector("input")!;
    const button = container.querySelector("button")!;
    expect(input.getAttribute("aria-label")).toBe("Terms");
    expect(button.getAttribute("aria-label")).toBe("Find");
    const enter = (init: KeyboardEventInit = {}) =>
        input.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                bubbles: true,
                cancelable: true,
                ...init,
            }),
        );
    let invalid = 0;
    input.addEventListener("invalid", () => invalid++);
    expect(enter()).toBe(false);
    button.click();
    expect(invalid).toBe(2);
    input.value = "  東京  ";
    expect(enter({ isComposing: true })).toBe(true);
    expect(enter({ keyCode: 229 })).toBe(true);
    input.addEventListener("keydown", (e) => e.preventDefault(), { once: true, capture: true });
    button.addEventListener("click", (e) => e.preventDefault(), { once: true, capture: true });
    enter();
    button.click();
    expect(searches).toEqual([]);
    expect(enter()).toBe(false);
    input.value = "إبرة";
    button.click();
    expect(searches).toEqual(["  東京  ", "إبرة"]);
});

test("a reset restores the controlled query before Enter or button validation", () => {
    const queries: string[] = [];
    render(() => (
        <form>
            <Component
                label="Site"
                inputLabel="Terms"
                searchLabel="Find"
                value="  東京  "
                required
                onSearch={(value) => queries.push(value)}
            />
        </form>
    ));
    const input = document.querySelector("input")!;
    input.value = "Discarded";
    input.form!.reset();
    input.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    input.form!.querySelector("button")!.click();
    expect(queries).toEqual(["  東京  ", "  東京  "]);
});
