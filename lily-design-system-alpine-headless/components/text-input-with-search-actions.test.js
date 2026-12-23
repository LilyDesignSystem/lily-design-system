import { it, expect } from "vitest";
import { mount, snippet, tick } from "../test/mount.js";

it("search validates the live field, respects composition and follows a form reset", async () => {
    await mount("text-input-with-search");
    const root = document.querySelector(".text-input-with-search");
    const input = root.querySelector("input");
    const button = root.querySelector("button");
    const form = document.body.appendChild(document.createElement("form"));
    form.append(root);
    await tick();
    const seen = [];
    root.addEventListener("lily:search", (e) => seen.push(e.detail.value));
    const enter = (init = {}) =>
        input.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                bubbles: true,
                cancelable: true,
                ...init,
            }),
        );
    input.required = true;
    enter();
    button.click();
    expect(seen).toEqual([]);
    input.defaultValue = "original";
    input.value = "edited";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await tick();
    expect(enter({ keyCode: 229 })).toBe(true);
    expect(enter({ isComposing: true })).toBe(true);
    button.addEventListener("click", (e) => e.preventDefault(), { capture: true, once: true });
    button.click();
    expect(enter()).toBe(false);
    form.reset();
    button.click();
    expect(seen).toEqual(["edited", "original"]);
});

it("a consumer's own trigger can still call search() and gets the current valid value", async () => {
    const name = "text-input-with-search";
    await mount(
        name,
        snippet(name).replace(
            "</div>",
            '<button type="button" id="other" @click="search()">Go</button></div>',
        ),
    );
    const root = document.querySelector(".text-input-with-search");
    const input = root.querySelector("input");
    const seen = [];
    root.addEventListener("lily:search", (event) => seen.push(event.detail.value));
    input.required = true;
    root.querySelector("#other").click();
    input.value = "live";
    root.querySelector("#other").click();
    await tick();
    expect(seen).toEqual(["live"]);
});
