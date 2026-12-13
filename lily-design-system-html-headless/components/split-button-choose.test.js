// split-button-choose.test.js
// tasks.md P75-T2b, in a real browser: a chosen item in the split-button's menu closes it and returns focus to the
// trigger; a disabled item leaves it open.

const path = require("path");

async function load() {
    await browser.url("file://" + path.resolve(__dirname, "split-button.html"));
    await browser.execute(() => {
        window.chosen = [];
        const menu = document.querySelector(".split-button-menu");
        menu.insertAdjacentHTML(
            "beforeend",
            '<div role="menu"><div role="menuitem" tabindex="-1">Print</div><div role="menuitem" tabindex="-1" aria-disabled="true">Export</div></div>',
        );
        for (const item of menu.querySelectorAll("[role=menuitem]"))
            item.addEventListener("click", () => window.chosen.push(item.textContent));
    });
}

const state = () =>
    browser.execute(() => ({
        chosen: window.chosen.join(","),
        open: document.querySelector(".split-button-menu").matches(":popover-open"),
        trigger: document.activeElement === document.querySelector(".split-button-menu-trigger"),
    }));

async function openMenu() {
    await (await $(".split-button-menu-trigger")).click();
    await browser.waitUntil(async () => (await state()).open, { timeout: 2000 });
}

describe("split-button: choosing an item", function () {
    it("a click on an item closes the menu and returns focus to the trigger", async function () {
        await load();
        await openMenu();
        await (await $("div=Print")).click();
        await browser.waitUntil(async () => (await state()).open === false, { timeout: 2000 });
        expect(await state()).toEqual({ chosen: "Print", open: false, trigger: true });
    });

    it("a disabled item leaves it open", async function () {
        await load();
        await openMenu();
        await (await $("div=Export")).click();
        expect((await state()).open).toBe(true);
    });
});
