// pin-input-div.test.js
// PinInputDiv component test

const path = require("path");

describe("PinInputDiv", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "pin-input-div.html"));
    });

    it("leaves digits and focus alone during composition and text selection", async function () {
        const result = await browser.execute(() => {
            const [one, two] = document.querySelectorAll(".pin-input-div input");
            one.value = "5";
            two.focus();
            two.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "Backspace",
                    isComposing: true,
                    bubbles: true,
                }),
            );
            two.dispatchEvent(
                new KeyboardEvent("keydown", { key: "ArrowLeft", shiftKey: true, bubbles: true }),
            );
            return [one.value, document.activeElement === two];
        });
        expect(result).toEqual(["5", true]);
    });

    it("fills consecutive boxes when autofill writes multiple digits", async function () {
        const result = await browser.execute(() => {
            const root = document.querySelector(".pin-input-div");
            const boxes = root.querySelectorAll("input");
            boxes[1].value = "7890";
            boxes[1].dispatchEvent(new Event("input", { bubbles: true }));
            return [root.dataset.value, document.activeElement === boxes[3]];
        });
        expect(result).toEqual(["789", true]);
    });

    it("should render the div element with correct class", async function () {
        const el = await $("div.pin-input-div");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("pin-input-div");
    });

    it("should have an aria-label attribute", async function () {
        const el = await $("div.pin-input-div");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });
});

// Keyboard behaviour (P12-T4): real key presses in a real browser.
describe("PinInputDiv keyboard", function () {
    async function load(inner) {
        await browser.url("file://" + path.resolve(__dirname, "pin-input-div.html"));
        if (inner !== undefined) {
            await browser.execute(
                (sel, html) => {
                    document.querySelector(sel).insertAdjacentHTML("beforeend", html);
                },
                ".pin-input-div",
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

    const vals = () =>
        browser.execute(() =>
            Array.from(document.querySelectorAll(".pin-input-div input")).map((i) => i.value),
        );
    const idx = () =>
        browser.execute(() =>
            Array.from(document.querySelectorAll(".pin-input-div input")).indexOf(
                document.activeElement,
            ),
        );
    async function start() {
        await load();
        await browser.execute(() => document.querySelector(".pin-input-div input").focus());
    }
    it("is a labelled group of single-digit numeric inputs", async function () {
        await load();
        expect(await attr(".pin-input-div", "role")).toBe("group");
        expect(await attr(".pin-input-div input", "inputmode")).toBe("numeric");
        expect(await attr(".pin-input-div input", "maxlength")).toBe("1");
    });
    it("typing a digit fills the field and moves to the next", async function () {
        await start();
        await browser.keys("1");
        await browser.keys("2");
        expect(await vals()).toEqual(["1", "2", "", ""]);
        expect(await idx()).toBe(2);
        expect(await attr(".pin-input-div", "data-value")).toBe("12");
    });
    it("a non-digit is rejected", async function () {
        await start();
        await browser.keys("a");
        expect(await vals()).toEqual(["", "", "", ""]);
        expect(await idx()).toBe(0);
    });
    it("ArrowLeft and ArrowRight move between fields", async function () {
        await start();
        await browser.keys("ArrowRight");
        await browser.keys("ArrowRight");
        expect(await idx()).toBe(2);
        await browser.keys("ArrowLeft");
        expect(await idx()).toBe(1);
        await browser.keys("ArrowLeft");
        await browser.keys("ArrowLeft");
        expect(await idx()).toBe(0);
    });
    it("Backspace on an empty field clears and focuses the previous one", async function () {
        await start();
        await browser.keys("1");
        await browser.keys("2");
        await browser.keys("Backspace");
        expect(await idx()).toBe(1);
        expect(await vals()).toEqual(["1", "", "", ""]);
        await browser.keys("Backspace");
        expect(await idx()).toBe(0);
        expect(await vals()).toEqual(["", "", "", ""]);
    });
});

// The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
describe("PinInputDiv in right-to-left", function () {
    it("swaps the left and right arrows", async function () {
        await browser.url("file://" + path.resolve(__dirname, "pin-input-div.html"));
        await browser.execute(() => {
            document.documentElement.dir = "rtl";
            const el = document.querySelector(".pin-input-div input");
            el.focus();
        });
        const focused = () =>
            browser.execute(() =>
                [...document.querySelectorAll(".pin-input-div input")].indexOf(
                    document.activeElement,
                ),
            );
        await browser.keys("ArrowLeft");
        expect(await focused()).toBe(1);
        await browser.keys("ArrowRight");
        expect(await focused()).toBe(0);
    });
});
