// menu-activation.test.js
// tasks.md P75-T2a, in a real browser: the APG menu button. Enter or Space on a focused item activates it (the items
// are role="menuitem" elements, not buttons, so the key did nothing before), and choosing an item closes the menu and
// returns focus to what opened it.

const path = require("path");

const items =
    '<div role="menuitem" tabindex="-1">Print</div><div role="menuitem" tabindex="-1">Export</div>';

async function load(name) {
    await browser.url("file://" + path.resolve(__dirname, `${name}.html`));
    await browser.execute((html) => {
        window.chosen = [];
        const menu = document.querySelector("[role=menu]");
        menu.insertAdjacentHTML("beforeend", html);
        for (const item of menu.querySelectorAll("[role=menuitem]"))
            item.addEventListener("click", () => window.chosen.push(item.textContent));
        document.body.insertAdjacentHTML("afterbegin", '<button id="opener">Opener</button>');
    }, items);
}

const state = () =>
    browser.execute(() => ({
        chosen: window.chosen.join(","),
        open: document.querySelector("[role=menu]").matches(":popover-open"),
        focus:
            document.activeElement.id || document.activeElement.getAttribute("aria-controls") || "",
    }));

describe("dropdown-menu: choosing an item", function () {
    for (const key of ["Enter", " "]) {
        it(`${key === " " ? "Space" : "Enter"} activates the item, closes the menu and returns focus`, async function () {
            await load("dropdown-menu");
            // From the keyboard, which opens on the first item; a pointer focuses the menu (tasks.md P85-T8).
            await browser.execute(() => document.querySelector("button[aria-controls]").focus());
            await browser.keys("Enter");
            await browser.waitUntil(
                () => browser.execute(() => document.activeElement.textContent === "Print"),
                { timeout: 2000 },
            );
            await browser.keys("ArrowDown");
            await browser.keys(key);
            await browser.waitUntil(async () => (await state()).open === false, { timeout: 2000 });
            expect(await state()).toEqual({
                chosen: "Export",
                open: false,
                focus: "dropdown-menu-1",
            });
        });
    }
});

describe("context-menu: choosing an item", function () {
    for (const key of ["Enter", " "]) {
        it(`${key === " " ? "Space" : "Enter"} activates the item, closes the menu and returns focus`, async function () {
            await load("context-menu");
            await (await $("#opener")).click();
            await browser.execute(() =>
                document.querySelector(".context-menu").setAttribute("data-open", "true"),
            );
            await browser.waitUntil(async () => (await state()).open, { timeout: 2000 });
            await browser.keys(key);
            await browser.waitUntil(async () => (await state()).open === false, { timeout: 2000 });
            expect(await state()).toEqual({ chosen: "Print", open: false, focus: "opener" });
        });
    }
});
