// text-area-input.test.js
// TextAreaInput component test

const path = require("path");

describe("TextAreaInput", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "text-area-input.html"));
    });

    it("should render the text-area-input element with correct class", async function () {
        const el = await $("textarea.text-area-input");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("text-area-input");
    });

    it("should have an aria-label attribute", async function () {
        const el = await $("textarea.text-area-input");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });

    // data-auto-resize (tasks.md P87-T16). The page's script ran before the attribute was there, so run it again.
    async function autoResize() {
        await browser.execute(() => {
            const field = document.querySelector("textarea.text-area-input");
            field.value = "";
            field.rows = 2;
            field.setAttribute("data-auto-resize", "");
            const old = [...document.scripts].find((s) =>
                s.textContent.includes("data-auto-resize"),
            );
            const script = document.createElement("script");
            script.textContent = old.textContent;
            document.body.append(script);
        });
    }
    const height = () =>
        browser.execute(() => document.querySelector("textarea.text-area-input").offsetHeight);
    const inline = () =>
        browser.execute(() => document.querySelector("textarea.text-area-input").style.height);

    it("without data-auto-resize sets no size", async function () {
        expect(await inline()).toBe("");
    });

    it("with it grows and shrinks with the text, never below its rows", async function () {
        const rows = await browser.execute(() => {
            const field = document.querySelector("textarea.text-area-input");
            field.rows = 2;
            return field.offsetHeight;
        });
        await autoResize();
        expect(Math.abs((await height()) - rows)).toBeLessThanOrEqual(1);
        await (await $("textarea.text-area-input")).click();
        for (const key of ["a", "Enter", "b", "Enter", "c", "Enter", "d", "Enter", "e"])
            await browser.keys(key);
        expect(await height()).toBeGreaterThan(rows + 30);
        for (let i = 0; i < 8; i++) await browser.keys("Backspace");
        expect(Math.abs((await height()) - rows)).toBeLessThanOrEqual(1);
    });
});
