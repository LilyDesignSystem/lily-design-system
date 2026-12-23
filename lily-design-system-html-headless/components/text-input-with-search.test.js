// text-input-with-search.test.js
// TextInputWithSearch component test

const path = require("path");

describe("TextInputWithSearch", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "text-input-with-search.html"));
    });

    it("validates late consumer controls and searches without submitting the enclosing form", async function () {
        await browser.execute(() => {
            const root = document.querySelector(".text-input-with-search");
            const form = document.body.appendChild(document.createElement("form"));
            form.append(root);
            root.setAttribute("aria-label", "Site");
            root.innerHTML =
                '<input type="text" required aria-label="Terms"><button type="button" aria-label="Find">Find</button>';
            window.searches = [];
            form.addEventListener("submit", (event) => {
                event.preventDefault();
                window.searches.push("submitted");
            });
            root.addEventListener("search", (event) => window.searches.push(event.detail.value));
        });
        const input = await $("input");
        expect(await input.getAttribute("aria-label")).toBe("Terms");
        expect(await (await $("button")).getComputedLabel()).toBe("Find");
        await input.click();
        await browser.keys("Enter");
        await input.setValue("lily");
        await browser.execute(() => {
            const field = document.querySelector("input");
            field.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "Enter",
                    keyCode: 229,
                    bubbles: true,
                    cancelable: true,
                }),
            );
        });
        await browser.keys("Enter");
        await browser.keys("Tab");
        await browser.keys("Space");
        expect(await browser.execute(() => window.searches)).toEqual(["lily", "lily"]);
    });

    it("the consumer can replace a field without searching an unrelated nested field", async function () {
        const result = await browser.execute(() => {
            const root = document.querySelector(".text-input-with-search");
            root.innerHTML =
                '<div class="text-input-with-search"><input type="text" value="nested"></div><input type="text" value="outer"><button type="button"><span>Go</span></button>';
            const searches = [];
            root.addEventListener("search", (event) => searches.push(event.detail.value));
            root.querySelector("span").click();
            root.querySelector(":scope > input").outerHTML =
                '<input type="text" value="replacement">';
            root.querySelector("button").click();
            return searches;
        });
        expect(result).toEqual(["outer", "replacement"]);
    });

    it("should render the div element with correct class", async function () {
        const el = await $("div.text-input-with-search");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("text-input-with-search");
    });
});
