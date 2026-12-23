// clipboard-copy-button.test.js
// ClipboardCopyButton component test

const path = require("path");

describe("ClipboardCopyButton", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "clipboard-copy-button.html"));
    });

    it("Tab reaches the button and Enter and Space copy once each without moving focus", async function () {
        await browser.execute(() => {
            const button = document.querySelector("button.clipboard-copy-button");
            button.setAttribute("aria-label", "Copy");
            button.dataset.clipboardText = "sample";
            window.writes = [];
            Object.defineProperty(navigator, "clipboard", {
                configurable: true,
                value: {
                    async writeText(text) {
                        window.writes.push(text);
                    },
                },
            });
        });
        await browser.keys("Tab");
        await browser.keys("Enter");
        expect(await browser.execute(() => window.writes)).toEqual(["sample"]);
        await browser.keys(" ");
        expect(
            await browser.execute(() => [
                window.writes,
                document.activeElement.getAttribute("aria-label"),
            ]),
        ).toEqual([["sample", "sample"], "Copy"]);
    });

    it("copies the edited value synchronously, ignores stale rejection and expires feedback", async function () {
        const result = await browser.execute(async () => {
            const button = document.querySelector("button.clipboard-copy-button");
            const field = document.createElement("textarea");
            field.id = "code";
            document.body.append(field);
            button.dataset.clipboardTarget = "#code";
            button.dataset.duration = "0";
            const writes = [],
                events = [];
            let reject;
            Object.defineProperty(navigator, "clipboard", {
                configurable: true,
                value: {
                    writeText(text) {
                        writes.push(text);
                        if (writes.length === 1)
                            return new Promise((_, r) => {
                                reject = r;
                            });
                        return Promise.resolve();
                    },
                },
            });
            document.addEventListener("lily-success", () => events.push("success"));
            document.addEventListener("lily-error", () => events.push("error"));
            button.setAttribute("aria-disabled", "true");
            button.click();
            button.removeAttribute("aria-disabled");
            field.value = "first";
            button.click();
            field.value = "edited";
            button.click();
            const immediate = writes.slice();
            reject(Error("stale"));
            await Promise.resolve();
            const copied = button.dataset.copied;
            await new Promise((r) => setTimeout(r, 10));
            const expired = button.dataset.copied;
            field.remove();
            button.click();
            button.dataset.clipboardText = "";
            button.click();
            await Promise.resolve();
            return { immediate, writes, events, copied, expired, type: button.type };
        });
        expect(result).toEqual({
            immediate: ["first", "edited"],
            writes: ["first", "edited", ""],
            events: ["success", "error", "success"],
            copied: "true",
            expired: "false",
            type: "button",
        });
    });

    it("should render the button element with correct class", async function () {
        const el = await $("button.clipboard-copy-button");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("clipboard-copy-button");
    });

    it("should have an aria-label attribute", async function () {
        const el = await $("button.clipboard-copy-button");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });
});
