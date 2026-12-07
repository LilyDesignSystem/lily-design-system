import { afterEach, describe, expect, test } from "vitest";

import { NestList } from "./nest-list.js";
import { NestListItem } from "./nest-list-item.js";
import { NestButton } from "./nest-button.js";
import { NestBackButton } from "./nest-back-button.js";
import { NestNav } from "./nest-nav.js";

for (const [tag, element] of [
    ["lily-nest-nav", NestNav],
    ["lily-nest-list", NestList],
    ["lily-nest-list-item", NestListItem],
    ["lily-nest-button", NestButton],
    ["lily-nest-back-button", NestBackButton],
] as const) {
    if (!customElements.get(tag)) customElements.define(tag, element);
}

afterEach(() => {
    document.body.innerHTML = "";
});

const SLOT =
    '<lily-nest-list><lily-nest-list-item><a href="#one">One</a></lily-nest-list-item>' +
    '<lily-nest-list-item value="two"><lily-nest-button>Two</lily-nest-button>' +
    '<lily-nest-list label="Two"><lily-nest-list-item><lily-nest-back-button label="Back to the menu">Back</lily-nest-back-button></lily-nest-list-item>' +
    '<lily-nest-list-item><a href="#two-a">Two A</a></lily-nest-list-item></lily-nest-list></lily-nest-list-item></lily-nest-list>';

async function setup(attrs = 'label="Services"') {
    document.body.innerHTML = `<lily-nest-nav ${attrs}>${SLOT}</lily-nest-nav>`;
    await Promise.resolve();
    return document.querySelector("lily-nest-nav")!;
}
const find = <T extends HTMLElement>(selector: string) => document.querySelector(selector) as T;
const deeper = () => find(".nest-list .nest-list");

describe("NestNav", () => {
    test("builds a named nav, real lists and rows, and shows one level", async () => {
        await setup();
        expect(find("nav.nest-nav").getAttribute("aria-label")).toBe("Services");
        expect(find("ol.nest-list > li.nest-list-item[data-value='two']")).toBeTruthy();
        expect(document.querySelector("lily-nest-list-item")).toBeNull();
        expect(deeper().hidden).toBe(true);
        expect(deeper().getAttribute("aria-label")).toBe("Two");
        expect(find("button.nest-button").getAttribute("type")).toBe("button");
        expect(find("button.nest-back-button").getAttribute("aria-label")).toBe("Back to the menu");
    });

    test("a press opens the level, reflects path and fires lily-change; back returns", async () => {
        const host = await setup();
        const paths: string[][] = [];
        host.addEventListener("lily-change", (e) => paths.push((e as CustomEvent).detail.path));
        find("button.nest-button").click();
        expect(deeper().hidden).toBe(false);
        expect(host.getAttribute("path")).toBe('["two"]');
        expect(document.activeElement).toBe(find("button.nest-back-button"));
        find("button.nest-back-button").click();
        expect(document.activeElement).toBe(find("button.nest-button"));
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
        expect(find("nav").className).toBe("nest-nav extra");
    });

    test("stops while removed and works again when put back", async () => {
        const host = await setup();
        host.remove();
        host.querySelector<HTMLElement>("button.nest-button")!.click();
        expect(host.getAttribute("path")).toBeNull();
        document.body.appendChild(host);
        find("button.nest-button").click();
        expect(host.getAttribute("path")).toBe('["two"]');
        expect(document.querySelectorAll("nav")).toHaveLength(1);
    });
});
