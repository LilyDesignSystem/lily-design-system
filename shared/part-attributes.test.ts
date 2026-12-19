// @vitest-environment jsdom
import { expect, test } from "vitest";

import { applyPartAttributes } from "./part-attributes";

test("writes attributes and classes, leaves the component's own alone, and takes them off again", () => {
    const el = document.createElement("button");
    el.className = "dropdown-menu-trigger compact";
    el.setAttribute("aria-expanded", "false");
    const undo = applyPartAttributes(
        el,
        {
            class: " compact  wide ",
            disabled: true,
            "data-size": 2,
            style: "anchor-name: --menu",
            "aria-expanded": "true",
            title: undefined,
            hidden: false,
            lang: null,
        },
        ["aria-expanded"],
    );
    expect(el.className).toBe("dropdown-menu-trigger compact wide");
    expect(el.getAttribute("disabled")).toBe("");
    expect(el.dataset.size).toBe("2");
    expect(el.hasAttribute("style")).toBe(true);
    expect(el.getAttribute("aria-expanded")).toBe("false");
    for (const name of ["title", "hidden", "lang"]) expect(el.hasAttribute(name)).toBe(false);
    undo();
    expect(el.getAttributeNames().sort()).toEqual(["aria-expanded", "class"]);
    expect(el.className).toBe("dropdown-menu-trigger compact");
});

test("with no attributes does nothing", () => {
    const el = document.createElement("div");
    applyPartAttributes(el, undefined, [])();
    expect(el.getAttributeNames()).toEqual([]);
});
