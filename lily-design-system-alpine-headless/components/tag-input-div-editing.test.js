import { it, expect } from "vitest";
import { mount, tick } from "../test/mount.js";

it("composition, cancellation and read-only mode protect both the draft and the last tag", async () => {
    await mount("tag-input-div");
    const root = document.querySelector(".tag-input-div");
    const input = root.querySelector("input");
    const tags = () =>
        [...root.querySelectorAll(".tag-input-div-list-item span")].map((s) => s.textContent);
    const press = async (key, init = {}) => {
        input.dispatchEvent(
            new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
        );
        await tick();
    };
    input.value = "one";
    await press("Enter");
    for (const key of ["Enter", "Backspace"]) {
        const draft = key === "Enter" ? "次" : "";
        input.value = draft;
        await press(key, { isComposing: true });
        await press(key, { keyCode: 229 });
        input.addEventListener("keydown", (event) => event.preventDefault(), {
            once: true,
            capture: true,
        });
        await press(key);
        input.readOnly = true;
        await press(key);
        input.readOnly = false;
        expect(tags()).toEqual(["one"]);
        expect(input.value).toBe(draft);
    }
    await press("Backspace");
    expect(tags()).toEqual([]);
});

it("a listener can start a new draft as soon as the tag is accepted", async () => {
    await mount("tag-input-div");
    const root = document.querySelector(".tag-input-div");
    const input = root.querySelector("input");
    root.addEventListener("lily:add", () => {
        input.value = "next";
    });
    input.value = "first";
    input.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    await tick();
    expect(input.value).toBe("next");
});
