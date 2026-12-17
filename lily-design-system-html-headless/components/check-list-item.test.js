// check-list-item.test.js
// CheckListItem component test

const path = require("path");

describe("CheckListItem", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "check-list-item.html"));
    });

    it("should render the li element with correct class", async function () {
        const el = await $("li.check-list-item");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("check-list-item");
    });

    // P96-T43: the Svelte CheckListItem of P96-T30 (bindable checked, name and value, a linked description).
    it("holds a native checkbox in a label, which a click on the label ticks and unticks", async function () {
        const box = await $("li.check-list-item > label > input[type=checkbox]");
        await expect(box).toExist();
        expect(await box.isSelected()).toBe(false);
        await $("li.check-list-item > label").click();
        expect(await box.isSelected()).toBe(true);
        await box.click();
        expect(await box.isSelected()).toBe(false);
    });

    it("puts name and value on the checkbox, so a ticked item is sent with a form", async function () {
        const sent = await browser.execute(() => {
            const list = document.querySelector("ol");
            const form = document.createElement("form");
            list.replaceWith(form);
            form.append(list);
            list.querySelector("input").checked = true;
            return [...new FormData(form).entries()];
        });
        expect(sent).toEqual([["example", "example"]]);
    });

    it("links the description, outside the label, to the checkbox", async function () {
        const link = await browser.execute(() => {
            const description = document.querySelector(".check-list-item-description");
            const box = document.querySelector(".check-list-item input");
            return {
                inLabel: description.closest("label") !== null,
                parent: description.parentElement.className,
                id: description.id,
                describedBy: box.getAttribute("aria-describedby"),
            };
        });
        expect(link.inLabel).toBe(false);
        expect(link.parent).toBe("check-list-item");
        expect(link.id).not.toBe("");
        expect(link.describedBy).toBe(link.id);
    });
});
