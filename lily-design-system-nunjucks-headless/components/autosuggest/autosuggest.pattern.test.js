// @vitest-environment jsdom
// The shared autosuggest contract against the macro's markup and autosuggest.js.
import { expect, test } from "vitest";

import { autosuggestFixture, runPattern } from "../../../shared/pattern-tester";
import { render } from "../../test/render.js";
import { initAutosuggest } from "./autosuggest.js";

test("meets the autosuggest contract", async () => {
    document.body.innerHTML = render("autosuggest", {
        id: "fruit",
        label: "Fruit",
        ...autosuggestFixture,
    }).document.body.innerHTML;
    const root = document.querySelector(".autosuggest");
    const handle = initAutosuggest(root);
    await runPattern("autosuggest", { root, hook: "autosuggest" });
    handle.dispose();
});

test("IME candidate selection leaves the highlighted suggestion intact", () => {
    document.body.innerHTML = render("autosuggest", {
        id: "fruit",
        label: "Fruit",
        ...autosuggestFixture,
    }).document.body.innerHTML;
    const root = document.querySelector(".autosuggest");
    const handle = initAutosuggest(root);
    const input = root.querySelector("input");
    try {
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
        const active = input.getAttribute("aria-activedescendant");
        expect(active).toBeTruthy();
        for (const key of ["ArrowDown", "Enter", "Escape"]) {
            const event = new KeyboardEvent("keydown", { key, keyCode: 229, cancelable: true });
            expect(input.dispatchEvent(event)).toBe(true);
            expect(input.getAttribute("aria-activedescendant")).toBe(active);
        }
    } finally {
        handle.dispose();
    }
});
