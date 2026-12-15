// splitter-drag.test.js
// tasks.md P85-T9, finding 33, in a real browser: a pointer drag moves the separator to the pointer's place across its
// parent, and "splitter-commit" fires once, at the end of the drag.

const path = require("path");

describe("splitter: dragging", function () {
    it("follows the pointer and commits once when released", async function () {
        await browser.url("file://" + path.resolve(__dirname, "splitter.html"));
        await browser.execute(() => {
            const separator = document.querySelector(".splitter");
            const box = document.createElement("div");
            box.style.cssText = "position:absolute;left:0;top:0;width:400px;height:100px;";
            separator.style.cssText = "position:absolute;left:200px;top:0;width:10px;height:100px;";
            separator.before(box);
            box.append(separator);
            window.commits = [];
            separator.addEventListener("splitter-commit", (e) =>
                window.commits.push(e.detail.value),
            );
        });
        const separator = await $(".splitter");
        await browser
            .action("pointer", { parameters: { pointerType: "mouse" } })
            .move({ origin: separator })
            .down()
            .move({ x: 100, y: 50, duration: 50 })
            .move({ x: 300, y: 50, duration: 50 })
            .up()
            .perform();
        expect(await separator.getAttribute("aria-valuenow")).toBe("75");
        expect(await browser.execute(() => window.commits)).toEqual([75]);
        expect(await browser.execute(() => document.activeElement.className)).toContain("splitter");
    });
});
