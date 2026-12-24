// combobox.test.js
// Combobox component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, snippet, tick } from "../test/mount.js";

const el = () => document.querySelector("div.combobox");
const input = () => document.querySelector(".combobox-input");
const listbox = () => document.querySelector(".combobox-listbox");
const opts = () => [...document.querySelectorAll(".combobox-option")];
const label = async () => {
    ["Apple", "Banana", "Cherry"].forEach((t, i) => (opts()[i].textContent = t));
    await tick();
};
const type = async (text) => {
    input().value = text;
    input().dispatchEvent(new Event("input", { bubbles: true }));
    await tick();
};
const press = async (target, key, init = {}) => {
    target.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
    await tick();
};

describe("Combobox", () => {
    it("renders the element with its base class", async () => {
        await mount("combobox");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("combobox")).toBe(true);
    });

    it("keeps the highlighted option during IME candidate selection", async () => {
        await mount("combobox");
        await label();
        await press(input(), "ArrowDown");
        const activeId = input().getAttribute("aria-activedescendant");
        expect(activeId).toBeTruthy();
        for (const key of ["ArrowDown", "Enter", "Escape"]) {
            await press(input(), key, { keyCode: 229 });
            expect(input().getAttribute("aria-activedescendant")).toBe(activeId);
        }
    });
    it("starts closed with the combobox contract on the input", async () => {
        await mount("combobox");
        expect(input().getAttribute("role")).toBe("combobox");
        expect(input().getAttribute("aria-expanded")).toBe("false");
        expect(input().getAttribute("aria-autocomplete")).toBe("list");
        expect(input().getAttribute("aria-controls")).toBe(listbox().id);
        expect(listbox().getAttribute("role")).toBe("listbox");
        expect(listbox().hidden).toBe(true);
    });
    it("typing opens the list and filters the options", async () => {
        await mount("combobox");
        await label();
        await type("an");
        expect(listbox().hidden).toBe(false);
        expect(input().getAttribute("aria-expanded")).toBe("true");
        expect(opts().map((o) => o.hidden)).toEqual([true, false, true]);
    });
    it("arrows move the active descendant and Enter chooses it", async () => {
        await mount("combobox");
        await label();
        await press(input(), "ArrowDown");
        expect(listbox().hidden).toBe(false);
        expect(input().getAttribute("aria-activedescendant")).toBe(opts()[0].id);
        await press(input(), "ArrowUp");
        expect(input().getAttribute("aria-activedescendant")).toBe(opts()[2].id);
        await press(input(), "Enter");
        expect(input().value).toBe("Cherry");
        expect(listbox().hidden).toBe(true);
        expect(input().hasAttribute("aria-activedescendant")).toBe(false);
    });
    it("clicking an option chooses it", async () => {
        await mount("combobox");
        await label();
        await press(input(), "ArrowDown");
        opts()[1].click();
        await tick();
        expect(input().value).toBe("Banana");
        expect(listbox().hidden).toBe(true);
    });
    it("Escape and an outside click close it", async () => {
        await mount("combobox");
        await press(input(), "ArrowDown");
        await press(input(), "Escape");
        expect(listbox().hidden).toBe(true);
        await press(input(), "ArrowDown");
        document.body.click();
        await tick();
        expect(listbox().hidden).toBe(true);
    });
    it("documents describedby and invalid on the input (P96-T17)", async () => {
        const { readFileSync } = await import("node:fs");
        const text = readFileSync("components/combobox.html", "utf8");
        expect(text).toContain('aria-describedby="person-hint person-error" aria-invalid="true"');
    });

    it("keeps the consumer's aria-describedby and aria-invalid on the input (P96-T17)", async () => {
        const html = snippet("combobox").replace(
            'class="combobox-input"',
            'class="combobox-input" aria-describedby="person-hint person-error" aria-invalid="true"',
        );
        await mount("combobox", html);
        expect(input().getAttribute("aria-describedby")).toBe("person-hint person-error");
        expect(input().getAttribute("aria-invalid")).toBe("true");
        expect(el().hasAttribute("aria-describedby")).toBe(false);
    });
    it("with a hidden field, sends the chosen option's value, clears it on typing, and a reset restores it", async () => {
        await mount(
            "combobox",
            '<form id="f"><div class="combobox" x-data="lilyCombobox()" x-bind="root"><input class="combobox-input" type="text" aria-label="Fruit" aria-controls="fruit-list" x-bind="input"><input type="hidden" name="fruit" x-bind="field"><div class="combobox-listbox" id="fruit-list" aria-label="Fruit" x-bind="listbox"><div class="combobox-option" data-value="apple" x-bind="option(\'fruit-1\')">Apple</div></div></div></form>',
        );
        const form = document.getElementById("f");
        expect(new FormData(form).get("fruit")).toBe("");
        await press(input(), "ArrowDown");
        await press(input(), "Enter");
        expect(input().value).toBe("Apple");
        expect(new FormData(form).get("fruit")).toBe("apple");
        await type("x");
        expect(new FormData(form).get("fruit")).toBe("");
        await press(input(), "ArrowDown");
        await press(input(), "Enter");
        form.reset();
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        await tick();
        await tick();
        expect(new FormData(form).get("fruit")).toBe("");
        expect(input().value).toBe("");
        form.reset();
        await type("later");
        await tick();
        expect(input().value).toBe("later");
        form.reset();
        document.querySelector(".combobox-option").click();
        await tick();
        await tick();
        expect(new FormData(form).get("fruit")).toBe("apple");
        form.reset();
        await tick();
        await tick();
        expect(new FormData(form).get("fruit")).toBe("");
        expect(input().value).toBe("");
    });

    describe("combobox reset and immediate keys", () => {
        const key = (key) =>
            input().dispatchEvent(
                new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
            );
        const setup = async (named) => {
            const field = named ? '<input type="hidden" name="fruit" x-bind="field">' : "";
            const html = snippet("combobox").replace(
                /<input\s+class="combobox-input"/,
                (input) => field + input,
            );
            await mount("combobox", `<form>${html}</form>`);
            await label();
            const form = input().form;
            expect(!!form.querySelector("input[type=hidden]")).toBe(named);
            return form;
        };

        it.each([false, true])(
            "discards an old highlight before Enter (named %s)",
            async (named) => {
                const form = await setup(named);
                const choose = vi.fn();
                form.addEventListener("lily:select", choose);
                await press(input(), "ArrowDown");
                form.reset();
                expect(key("Enter")).toBe(true);
                await tick();
                expect(choose).not.toHaveBeenCalled();
                expect(input().hasAttribute("aria-activedescendant")).toBe(false);
                expect(input().getAttribute("aria-expanded")).toBe("false");
            },
        );

        it.each([false, true])(
            "navigates the restored options, then honours a cancelled reset (named %s)",
            async (named) => {
                const form = await setup(named);
                await type("cher");
                await press(input(), "ArrowDown");
                form.reset();
                key("ArrowDown");
                key("Enter");
                await tick();
                expect(input().value).toBe("Apple");
                if (named) expect(new FormData(form).get("fruit")).toBe("Apple");
                await press(input(), "ArrowDown");
                form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
                form.reset();
                expect(key("Enter")).toBe(false);
                await tick();
                expect(input().value).toBe("Apple");
            },
        );

        it("an unnamed combobox resets its filter, text and active option without another key", async () => {
            const form = await setup(false);
            await type("ban");
            await press(input(), "ArrowDown");
            form.reset();
            await tick();
            expect(input().value).toBe("");
            expect(input().getAttribute("aria-expanded")).toBe("false");
            expect(opts().map((option) => option.hidden)).toEqual([false, false, false]);
            expect(input().hasAttribute("aria-activedescendant")).toBe(false);
        });
    });

    it("combobox reset follows a reassigned owner and keeps a newer edit", async () => {
        await mount(
            "combobox",
            `<form id="first">${snippet("combobox")}</form><form id="second"></form>`,
        );
        await label();
        const first = input().form;
        const second = document.querySelector("#second");
        await type("ban");
        input().setAttribute("form", "second");
        first.reset();
        await tick();
        expect(input().value).toBe("ban");
        second.reset();
        await type("app");
        expect(input().value).toBe("app");
        expect(input().getAttribute("aria-expanded")).toBe("true");
        second.reset();
        await tick();
        expect(input().value).toBe("");
        expect(input().getAttribute("aria-expanded")).toBe("false");
    });
});
