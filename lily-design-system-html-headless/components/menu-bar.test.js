// menu-bar.test.js
// MenuBar component test

const path = require("path");

describe("MenuBar", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "menu-bar.html"));
    });

    it("should render the div element with correct class", async function () {
        const el = await $("div.menu-bar");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("menu-bar");
    });

    it("should have the correct ARIA role", async function () {
        const el = await $("div.menu-bar");
        const roleAttr = await el.getAttribute("role");
        expect(roleAttr).toBe("menubar");
    });

    it("should have an aria-label attribute", async function () {
        const el = await $("div.menu-bar");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });
});

// Keyboard behaviour (P12-T4): real key presses in a real browser.
describe("MenuBar keyboard", function () {
    async function load(inner) {
        await browser.url("file://" + path.resolve(__dirname, "menu-bar.html"));
        if (inner !== undefined) {
            await browser.execute(
                (sel, html) => {
                    document.querySelector(sel).insertAdjacentHTML("beforeend", html);
                },
                ".menu-bar",
                inner,
            );
        }
    }
    async function active() {
        return browser.execute(() => document.activeElement && document.activeElement.id);
    }
    async function focus(id) {
        await browser.execute((i) => document.getElementById(i).focus(), id);
    }
    async function attr(selector, name) {
        return browser.execute((s, n) => document.querySelector(s).getAttribute(n), selector, name);
    }

    const ITEMS =
        '<button id="a" role="menuitem" tabindex="-1">a</button><button id="b" role="menuitem" tabindex="-1">b</button><button id="c" role="menuitem" tabindex="-1">c</button>';
    it("opens and closes only the submenu in the menubar's shadow root", async function () {
        await load(
            '<button role="menuitem" aria-controls="more" aria-expanded="false">More</button><div role="menu" id="more" hidden><button role="menuitem">Print</button></div>',
        );
        await browser.execute(() => {
            const bar = document.querySelector(".menu-bar");
            const host = document.body.appendChild(document.createElement("div"));
            host.id = "host";
            const shadow = host.attachShadow({ mode: "open" });
            document.body.append(bar.cloneNode(true));
            shadow.append(bar);
            bar.firstElementChild.focus();
        });
        const state = () =>
            browser.execute(() => {
                const shadow = document.getElementById("host").shadowRoot;
                return [
                    shadow.activeElement?.textContent,
                    shadow.getElementById("more").hidden,
                    document.getElementById("more").hidden,
                ];
            });
        await browser.keys("ArrowDown");
        expect(await state()).toEqual(["Print", false, true]);
        expect(await attr('.menu-bar [aria-controls="more"]', "aria-expanded")).toBe("false");
        await browser.keys("Escape");
        expect(await state()).toEqual(["More", true, true]);
    });
    it("ArrowRight moves to the next item and wraps", async function () {
        await load(ITEMS);
        await focus("a");
        await browser.keys("ArrowRight");
        expect(await active()).toBe("b");
        await focus("c");
        await browser.keys("ArrowRight");
        expect(await active()).toBe("a");
    });
    it("ArrowLeft moves to the previous item and wraps", async function () {
        await load(ITEMS);
        await focus("b");
        await browser.keys("ArrowLeft");
        expect(await active()).toBe("a");
        await browser.keys("ArrowLeft");
        expect(await active()).toBe("c");
    });
    it("Home and End jump to the first and last item", async function () {
        await load(ITEMS);
        await focus("b");
        await browser.keys("End");
        expect(await active()).toBe("c");
        await browser.keys("Home");
        expect(await active()).toBe("a");
    });
    it("ignores keys that are not part of its contract", async function () {
        await load(ITEMS);
        await focus("b");
        await browser.keys("x");
        expect(await active()).toBe("b");
    });
});
