// expander.test.js
// Expander component test

const path = require("path");

describe("Expander", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "expander.html"));
    });

    it("should render the div element with correct class", async function () {
        const el = await $("div.expander");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("expander");
    });

    it("hides collapsed content with hidden, so it leaves the page and the tab order", async function () {
        const state = await browser.execute(function () {
            var root = document.querySelector("div.expander");
            root.innerHTML =
                '<button data-trigger type="button">More</button><div data-content><a href="#x">Link</a></div>';
            // Wire the markup just added, by running the snippet's own script again.
            // eslint-disable-next-line no-eval
            eval(document.querySelector("script").textContent);
            var trigger = root.querySelector("[data-trigger]");
            var content = root.querySelector("[data-content]");
            var out = {
                closedHidden: content.hidden,
                closedAria: content.hasAttribute("aria-hidden"),
            };
            trigger.click();
            out.openHidden = content.hidden;
            trigger.click();
            out.reclosedHidden = content.hidden;
            return out;
        });
        expect(state).toEqual({
            closedHidden: true,
            closedAria: false,
            openHidden: false,
            reclosedHidden: true,
        });
    });

    // The stable sub-classes a theme styles (components/expander; tasks.md P96-T75).
    it("ships a button and its collapsed content, with their sub-classes", async function () {
        const trigger = await $("button.expander-trigger[data-trigger]");
        const content = await $("div.expander-content[data-content]");
        expect(await trigger.getAttribute("aria-expanded")).toBe("false");
        expect(await trigger.getAttribute("aria-controls")).toBe(await content.getAttribute("id"));
        expect(await content.getAttribute("hidden")).not.toBeNull();
    });

    it("should not name the generic div", async function () {
        const el = await $("div.expander");
        expect(await el.getAttribute("aria-label")).toBeNull();
    });
});
