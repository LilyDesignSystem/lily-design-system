// An element updated after it is built says what a new one would (tasks.md P96-T58).
import { afterEach, describe, expect, test } from "vitest";

const modules = import.meta.glob(["./*.ts", "!./*.test.ts", "!./*.stories.ts"], {
    eager: true,
}) as Record<string, Record<string, unknown>>;

function define(slug: string): string {
    const element = Object.values(modules[`./${slug}.ts`]!).find(
        (value) => typeof value === "function" && value.prototype instanceof HTMLElement,
    ) as CustomElementConstructor;
    const tag = `update-${slug}`;
    if (!customElements.get(tag)) customElements.define(tag, element);
    return tag;
}

function render(slug: string, attributes: Record<string, string>): HTMLElement {
    const host = document.createElement(define(slug));
    for (const [name, value] of Object.entries(attributes)) host.setAttribute(name, value);
    document.body.append(host);
    return host;
}

afterEach(() => {
    document.body.innerHTML = "";
});

const named = Object.keys(modules).map((path) => path.slice(2, -3));
const sources = import.meta.glob("./*.ts", {
    eager: true,
    query: "?raw",
    import: "default",
}) as Record<string, string>;

describe("a removed label takes its name with it", () => {
    const slugs = named.filter((slug) =>
        /nameFromLabel\(this, label\)/.test(sources[`./${slug}.ts`]!),
    );

    test.each(slugs)("%s", (slug) => {
        // Some of these are named only while open.
        const host = render(slug, { label: "Before", open: "" });
        expect(host.getAttribute("aria-label")).toBe("Before");
        host.removeAttribute("label");
        expect(host.getAttribute("aria-label")).toBeNull();
    });

    test("on the element inside too, and an empty one names an input nothing", () => {
        const drawer = render("drawer", { label: "Filters" });
        drawer.removeAttribute("label");
        expect(drawer.querySelector("dialog")!.hasAttribute("aria-label")).toBe(false);
        const toggle = render("switch-button", { label: "Alerts" });
        toggle.removeAttribute("label");
        expect(toggle.querySelector("button")!.hasAttribute("aria-label")).toBe(false);
    });

    test("a name that did not come from label is left alone", () => {
        const popover = render("popover", { "aria-label": "Mine" });
        popover.setAttribute("open", "");
        expect(popover.getAttribute("aria-label")).toBe("Mine");
    });
});

describe("a rating radio's data-value follows its value", () => {
    test.each([
        "emoji-character-radio-input",
        "five-face-rating-radio-input",
        "five-star-rating-radio-input",
        "net-promoter-score-radio-input",
        "red-amber-green-radio-input",
        "red-orange-yellow-green-blue-radio-input",
    ])("%s", (slug) => {
        const host = render(slug, { value: "1" });
        host.setAttribute("value", "2");
        expect(host.querySelector("input")!.dataset["value"]).toBe("2");
    });
});

test("a wheel picker's description is on its listbox only, and follows", () => {
    const host = render("wheel-picker", { label: "Hour", "aria-describedby": "one" });
    const list = host.querySelector('[role="listbox"]')!;
    expect(host.querySelectorAll("[aria-describedby]").length).toBe(1); // the listbox
    host.setAttribute("aria-describedby", "two");
    expect(list.getAttribute("aria-describedby")).toBe("two");
    expect(host.querySelectorAll('[aria-describedby="one"]').length).toBe(0);
});

test("a splitter's position follows its unit size", () => {
    const host = render("splitter", { value: "40" });
    const before = host.style.getPropertyValue("--splitter-position");
    host.setAttribute("unit-size", "2");
    const fresh = render("splitter", { value: "40", "unit-size": "2" });
    expect(host.style.getPropertyValue("--splitter-position")).toBe(
        fresh.style.getPropertyValue("--splitter-position"),
    );
    expect(host.style.getPropertyValue("--splitter-position")).not.toBe(before);
});
