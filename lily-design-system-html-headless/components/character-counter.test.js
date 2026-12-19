// character-counter.test.js
// CharacterCounter component test

const path = require("path");

describe("CharacterCounter", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "character-counter.html"));
    });

    it("should render the span element with correct class", async function () {
        const el = await $("span.character-counter");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("character-counter");
    });

    it("hides the visible count and names the status", async function () {
        expect(await $(".character-counter-text").getAttribute("aria-hidden")).toBe("true");
        const status = await $(".character-counter-status");
        expect(await status.getAttribute("role")).toBe("status");
        expect(await status.getAttribute("aria-label")).not.toBeNull();
    });

    it("follows the field at once, and announces only after a pause", async function () {
        await $("#character-counter-field").setValue("abc");
        expect(await $(".character-counter-text").getText()).toBe("3 / 200");
        expect(await $("span.character-counter").getAttribute("data-count")).toBe("3");
        expect(await $(".character-counter-status").getProperty("textContent")).toBe("0 / 200");
        await browser.pause(1200);
        expect(await $(".character-counter-status").getProperty("textContent")).toBe("3 / 200");
    });

    it("speaks from the threshold, in the consumer's words, counting what a person sees", async function () {
        await browser.execute(() => {
            // A clone has no listeners, so the script runs on it afresh, as it would on a page written this way.
            const old = document.querySelector(".character-counter");
            const root = old.cloneNode(true);
            old.replaceWith(root);
            const set = { max: 4, unit: "grapheme", threshold: 2, announceDelay: 50 };
            Object.assign(root.dataset, set, {
                counterTemplate: "Left: {remaining}",
                overTemplate: "Over: {over}",
            });
            const script = document.createElement("script");
            script.textContent = document.querySelector("script").textContent;
            document.body.append(script);
        });
        const type = (text) =>
            browser.execute((value) => {
                const field = document.getElementById("character-counter-field");
                field.value = value;
                field.dispatchEvent(new Event("input"));
            }, text);
        const said = () => $(".character-counter-status").getProperty("textContent");
        await type("a");
        await browser.waitUntil(async () => (await said()) === "");
        expect(await $(".character-counter-text").getText()).toBe("Left: 3");
        expect(await $(".character-counter").getAttribute("data-below-threshold")).toBe("");
        await type("a👍🏽");
        await browser.waitUntil(async () => (await said()) === "Left: 2");
        await type("abcdef");
        await browser.waitUntil(async () => (await said()) === "Over: 2");
    });
});
