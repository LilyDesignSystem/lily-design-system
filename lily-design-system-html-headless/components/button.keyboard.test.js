// button.keyboard.test.js
// Button keyboard test, with real keys in a real browser

const path = require("path");

const active = () =>
    browser.execute(() => {
        const el = document.activeElement;
        return {
            tag: el.tagName.toLowerCase(),
            className: el.className,
            label: el.getAttribute("aria-label"),
            role: el.getAttribute("role"),
            text: el.textContent.trim(),
            value: el.value,
            checked: el.checked,
        };
    });

describe("Button keyboard", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "button.html"));
    });

    it("Tab reaches it, and Enter and Space activate it", async function () {
        await browser.execute(() => {
            window.clicks = 0;
            document.querySelector(".button").addEventListener("click", () => window.clicks++);
        });
        await browser.keys("Tab");
        expect((await active()).tag).toBe("button");
        expect((await active()).label).not.toBeNull();
        await browser.keys("Enter");
        await browser.keys(" ");
        expect(await browser.execute(() => window.clicks)).toBe(2);
    });

    // Focusable but disabled (tasks.md P85-T15): aria-disabled, never the native disabled.
    const prepare = (disabled) =>
        browser.execute((disabled) => {
            const button = document.querySelector(".button");
            const form = document.createElement("form");
            const field = document.createElement("input");
            button.before(form);
            form.append(field, button);
            window.clicks = 0;
            window.submits = 0;
            // Attached before the page's script could run again, as an onclick attribute is.
            button.onclick = () => window.clicks++;
            form.addEventListener("submit", (event) => {
                event.preventDefault();
                window.submits++;
            });
            button.setAttribute("aria-disabled", String(disabled));
            // The page's own script, run again for the hook, as it runs once for markup that already has it.
            button.setAttribute("data-disabled-focusable", "");
            const script = document.createElement("script");
            script.textContent = document.querySelector("script").textContent;
            document.body.append(script);
            field.focus();
        }, disabled);
    const counts = () => browser.execute(() => [window.clicks, window.submits]);
    const pressEveryWay = async () => {
        await browser.keys("Enter"); // the form's implicit submission, from the field
        await browser.keys("Tab");
        expect((await active()).tag).toBe("button");
        await browser.keys("Enter");
        await browser.keys(" ");
        await $(".button").click();
    };

    it("with data-disabled-focusable it takes focus and refuses every activation", async function () {
        await prepare(true);
        await pressEveryWay();
        expect(await counts()).toEqual([0, 0]);
    });

    it("is an ordinary button again once aria-disabled is not true", async function () {
        await prepare(false);
        await pressEveryWay();
        expect(await counts()).toEqual([4, 4]);
    });
});
