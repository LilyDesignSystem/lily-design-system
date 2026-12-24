import { render } from "@testing-library/vue";
import { describe, expect, onTestFinished, test } from "vitest";

import Subject from "./TextInputWithSearch.vue";

describe("TextInputWithSearch", () => {
    test("renders root element with canonical class", () => {
        const { container } = render(Subject, { props: { label: "Demo" } });
        const el = container.querySelector(".text-input-with-search");
        expect(el).toBeTruthy();
        expect(el?.tagName.toLowerCase()).toBe("div");
    });

    test("appends class prop to root", () => {
        const { container } = render(Subject, { props: { label: "Demo", class: "extra" } });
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
    const { container } = render(Subject, {
        props: {
            label: "Site",
            inputLabel: "Terms",
            searchLabel: "Find",
            required: true,
            onsearch: search,
        },
    });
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

test.each(["Enter", "button"])(
    "a same-task %s search after reset validates the original query",
    async (trigger) => {
        const form = document.body.appendChild(document.createElement("form"));
        onTestFinished(() => form.remove());
        const queries: string[] = [];
        render(Subject, {
            container: form,
            props: {
                label: "Site",
                inputLabel: "Terms",
                searchLabel: "Search",
                required: true,
                modelValue: "  東京  ",
                onsearch: (query: string) => {
                    queries.push(query);
                },
            },
        });
        const input = form.querySelector("input")!;
        const search = () => {
            if (trigger === "button") form.querySelector("button")!.click();
            else
                expect(
                    input.dispatchEvent(
                        new KeyboardEvent("keydown", {
                            key: "Enter",
                            bubbles: true,
                            cancelable: true,
                        }),
                    ),
                ).toBe(false);
        };
        const edit = (value: string) => {
            input.value = value;
            input.dispatchEvent(new Event("input", { bubbles: true }));
        };
        edit("Discarded");
        form.reset();
        search();
        expect(queries).toEqual(["  東京  "]);
        edit("Keep");
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        search();
        form.reset();
        edit("إبرة");
        await new Promise((resolve) => setTimeout(resolve, 5));
        search();
        expect(input.value).toBe("إبرة");
        expect(queries).toEqual(["  東京  ", "Keep", "إبرة"]);
    },
);
