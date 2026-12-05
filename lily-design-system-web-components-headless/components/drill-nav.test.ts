import { afterEach, describe, expect, test } from "vitest";

import { DrillList } from "./drill-list.js";
import { DrillListItem } from "./drill-list-item.js";
import { DrillButton } from "./drill-button.js";
import { DrillBackButton } from "./drill-back-button.js";
import { DrillNav } from "./drill-nav.js";

for (const [tag, element] of [
    ["lily-drill-nav", DrillNav],
    ["lily-drill-list", DrillList],
    ["lily-drill-list-item", DrillListItem],
    ["lily-drill-button", DrillButton],
    ["lily-drill-back-button", DrillBackButton],
] as const) {
    if (!customElements.get(tag)) customElements.define(tag, element);
}

afterEach(() => {
    document.body.innerHTML = "";
});

const SLOT =
    '<lily-drill-list><lily-drill-list-item><a href="#one">One</a></lily-drill-list-item>' +
    '<lily-drill-list-item value="two"><lily-drill-button>Two</lily-drill-button>' +
    '<lily-drill-list label="Two"><lily-drill-list-item><lily-drill-back-button label="Back to the menu">Back</lily-drill-back-button></lily-drill-list-item>' +
    '<lily-drill-list-item><a href="#two-a">Two A</a></lily-drill-list-item></lily-drill-list></lily-drill-list-item></lily-drill-list>';

async function setup(attrs = 'label="Services"') {
    document.body.innerHTML = `<lily-drill-nav ${attrs}>${SLOT}</lily-drill-nav>`;
    await Promise.resolve();
    return document.querySelector("lily-drill-nav")!;
}
const find = <T extends HTMLElement>(selector: string) => document.querySelector(selector) as T;
const deeper = () => find(".drill-list .drill-list");

describe("DrillNav", () => {
    test("builds a named nav, real lists and rows, and shows one level", async () => {
        await setup();
        expect(find("nav.drill-nav").getAttribute("aria-label")).toBe("Services");
        expect(find("ol.drill-list > li.drill-list-item[data-value='two']")).toBeTruthy();
        expect(document.querySelector("lily-drill-list-item")).toBeNull();
        expect(deeper().hidden).toBe(true);
        expect(deeper().getAttribute("aria-label")).toBe("Two");
        expect(find("button.drill-button").getAttribute("type")).toBe("button");
        expect(find("button.drill-back-button").getAttribute("aria-label")).toBe(
            "Back to the menu",
        );
    });

    test("a press opens the level, reflects path and fires lily-change; back returns", async () => {
        const host = await setup();
        const paths: string[][] = [];
        host.addEventListener("lily-change", (e) => paths.push((e as CustomEvent).detail.path));
        find("button.drill-button").click();
        expect(deeper().hidden).toBe(false);
        expect(host.getAttribute("path")).toBe('["two"]');
        expect(document.activeElement).toBe(find("button.drill-back-button"));
        find("button.drill-back-button").click();
        expect(document.activeElement).toBe(find("button.drill-button"));
        expect(paths).toEqual([["two"], []]);
    });

    test("follows the path, label and class attributes", async () => {
        const host = await setup('label="Services" path="two"');
        expect(deeper().hidden).toBe(false);
        host.setAttribute("path", "[]");
        expect(deeper().hidden).toBe(true);
        host.setAttribute("label", "Menu");
        host.setAttribute("class", "extra");
        expect(find("nav").getAttribute("aria-label")).toBe("Menu");
        expect(find("nav").className).toBe("drill-nav extra");
    });

    test("stops while removed and works again when put back", async () => {
        const host = await setup();
        host.remove();
        host.querySelector<HTMLElement>("button.drill-button")!.click();
        expect(host.getAttribute("path")).toBeNull();
        document.body.appendChild(host);
        find("button.drill-button").click();
        expect(host.getAttribute("path")).toBe('["two"]');
        expect(document.querySelectorAll("nav")).toHaveLength(1);
    });
});
