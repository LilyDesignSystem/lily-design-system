// tag-input-parse.test.js
// TagInputDiv parse and Splitter data-unit-size (tasks.md P85-T9), in a real browser.

const path = require("path");

describe("TagInputDiv parse", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "tag-input-div.html"));
    });

    it("Enter adds every tag and keeps the rejected ones; a paste of two or more adds them", async function () {
        const result = await browser.execute(() => {
            const root = document.querySelector(".tag-input-div");
            const field = root.querySelector(".tag-input-div-field");
            const asked = [];
            root.parse = (text) => text.split(",");
            root.addEventListener("tag-input-div-add", (event) => {
                asked.push(event.detail.value);
                if (event.detail.value === "b") event.preventDefault();
            });
            field.value = "a, b ,c";
            field.dispatchEvent(
                new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
            );
            const kept = field.value;
            const paste = (text) => {
                const data = new DataTransfer();
                data.setData("text/plain", text);
                const event = new ClipboardEvent("paste", {
                    clipboardData: data,
                    bubbles: true,
                    cancelable: true,
                });
                field.dispatchEvent(event);
                return event.defaultPrevented;
            };
            field.value = "draft";
            const one = paste("d");
            const two = paste("e,f");
            return { asked, kept, one, two, value: field.value };
        });
        expect(result).toEqual({
            asked: ["a", "b", "c", "e", "f"],
            kept: "b",
            one: false,
            two: true,
            value: "draft",
        });
    });
});

describe("Splitter data-unit-size", function () {
    it("writes the position in pixels, and refuses a size that is not positive", async function () {
        await browser.url("file://" + path.resolve(__dirname, "splitter.html"));
        const result = await browser.execute(() => {
            const source = document.querySelector("script").textContent;
            let bar;
            // A fresh copy of the separator each time, so the listeners the page's own script added are gone.
            const run = (size) => {
                const old = document.querySelector(".splitter");
                bar = old.cloneNode(true);
                old.replaceWith(bar);
                bar.dataset.unitSize = size;
                try {
                    (0, eval)(source);
                    return "attached";
                } catch (error) {
                    return error.name;
                }
            };
            const bad = run("no");
            const good = run("2");
            bar.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "ArrowRight",
                    bubbles: true,
                    cancelable: true,
                }),
            );
            return {
                bad,
                good,
                value: bar.getAttribute("aria-valuenow"),
                position: bar.style.getPropertyValue("--splitter-position"),
            };
        });
        expect(result).toEqual({
            bad: "RangeError",
            good: "attached",
            value: "51",
            position: "102px",
        });
    });
});
