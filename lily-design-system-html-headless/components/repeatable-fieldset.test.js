// repeatable-fieldset.test.js
// RepeatableFieldset component test

const path = require("path");

describe("RepeatableFieldset", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "repeatable-fieldset.html"));
    });

    it("keyboard submission carries only the activated action and preserves unfinished rows", async function () {
        await browser.execute(() => {
            const form = document.body.appendChild(document.createElement("form"));
            form.append(document.querySelector("fieldset"));
            const [first, second] = form.querySelectorAll("input");
            first.value = "Edited";
            second.required = true;
            window.submissions = [];
            form.addEventListener("submit", (event) => {
                event.preventDefault();
                window.submissions.push([...new FormData(form, event.submitter)]);
            });
            form.querySelectorAll(".repeatable-fieldset-remove")[1].focus();
        });
        await browser.keys("Enter");
        await browser.keys("Tab");
        await browser.keys(" ");
        expect(await browser.execute(() => window.submissions)).toEqual([
            [
                ["medicine-0", "Edited"],
                ["medicine-1", ""],
                ["medicines-remove", "1"],
            ],
            [
                ["medicine-0", "Edited"],
                ["medicine-1", ""],
                ["medicines-add", "1"],
            ],
        ]);
    });

    it("is a named fieldset with one named fieldset per item", async function () {
        const root = await $("fieldset.repeatable-fieldset");
        expect(await root.getComputedRole()).toBe("group");
        expect(await root.getComputedLabel()).toBe("Medicines");
        expect(await root.getAttribute("role")).toBeNull();
        await expect(root).toExist();
        const items = await $$(".repeatable-fieldset-item");
        expect(items.length).toBe(2);
        expect(await items[1].getComputedLabel()).toBe("Medicine 2");
        expect(await items[1].$("legend").getText()).toBe("Medicine 2");
    });

    it("its buttons submit the form for a server round trip, with the item's index", async function () {
        const remove = await $$(".repeatable-fieldset-remove");
        expect(await remove[1].getAttribute("type")).toBe("submit");
        expect(await remove[1].getAttribute("name")).toBe("medicines-remove");
        expect(await remove[1].getAttribute("value")).toBe("1");
        expect(await $(".repeatable-fieldset-add").getAttribute("name")).toBe("medicines-add");
    });
    it("omits disabled rows and restores index zero even when both values match", async function () {
        const submissions = await browser.execute(() => {
            const form = document.body.appendChild(document.createElement("form"));
            const group = form.appendChild(document.querySelector("fieldset.repeatable-fieldset"));
            const row = group.querySelector(".repeatable-fieldset-item");
            const remove = row.querySelector(".repeatable-fieldset-remove");
            for (const field of group.querySelectorAll("input")) field.value = "Same";
            const entries = () => [...new FormData(form, remove)];
            row.disabled = true;
            const disabledRow = entries();
            row.disabled = false;
            group.disabled = true;
            const disabledGroup = entries();
            group.disabled = false;
            return [disabledRow, disabledGroup, entries()];
        });
        expect(submissions).toEqual([
            [["medicine-1", "Same"]],
            [],
            [
                ["medicine-0", "Same"],
                ["medicines-remove", "0"],
                ["medicine-1", "Same"],
            ],
        ]);
    });
});
