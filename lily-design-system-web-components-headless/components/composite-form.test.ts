// A composite input given name (and form) puts it on the control that holds the value, so a form submits what was typed
// (tasks.md P96-T58).
import { afterEach, expect, test } from "vitest";

import "../index.js";

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
afterEach(() => (document.body.innerHTML = ""));

test.each([
    ["input-with-mask", "input"],
    ["mentions-input", "input"],
    ["password-input-or-text-input-div", "input"],
    ["text-area-input-with-character-counter", "textarea"],
    ["text-input-with-search", "input"],
])("%s submits its value under its name", async (slug, selector) => {
    document.body.innerHTML = `<form id="owner"></form><lily-${slug} label="L" name="n" form="owner" value="abc"></lily-${slug}>`;
    const form = document.querySelector("form")!;
    const host = document.body.lastElementChild!;
    expect([...new FormData(form).entries()]).toEqual([["n", "abc"]]);

    host.setAttribute("name", "other");
    await settle();
    expect([...new FormData(form).entries()]).toEqual([["other", "abc"]]);
    host.removeAttribute("name");
    await settle();
    expect(host.querySelector(selector)!.hasAttribute("name")).toBe(false);
});
