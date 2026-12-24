import { describe, expect, it } from "vitest";
import { render } from "../../test/render.js";

const items = [
    {
        legend: "Medicine 1",
        removeLabel: "Remove medicine 1",
        html: '<label>Name <input name="medicine-0"></label>',
    },
    {
        legend: "Medicine 2",
        removeLabel: "Remove medicine 2",
        html: '<label>Name <input name="medicine-1"></label>',
    },
];

describe("repeatable-fieldset", () => {
    it("renders a named fieldset with one named fieldset per item and submit buttons for the server", () => {
        const { document } = render("repeatable-fieldset", {
            legend: "Medicines",
            name: "medicines",
            addLabel: "Add another medicine",
            items,
        });
        const root = document.querySelector("fieldset.repeatable-fieldset");
        expect(root.hasAttribute("role")).toBe(false);
        expect(root.hasAttribute("aria-label")).toBe(false);
        expect(root.firstElementChild.tagName).toBe("LEGEND");
        expect(root.querySelector(":scope > legend").textContent).toBe("Medicines");
        const fieldsets = root.querySelectorAll(".repeatable-fieldset-item");
        expect([...fieldsets].map((f) => f.querySelector("legend").textContent)).toEqual([
            "Medicine 1",
            "Medicine 2",
        ]);
        const remove = fieldsets[1].querySelector(".repeatable-fieldset-remove");
        expect(remove.getAttribute("type")).toBe("submit");
        expect(remove.getAttribute("name")).toBe("medicines-remove");
        expect(remove.getAttribute("value")).toBe("1");
        expect(root.querySelector(".repeatable-fieldset-add").getAttribute("name")).toBe(
            "medicines-add",
        );
    });

    it("a null upper limit lets an empty list submit its first add", () => {
        const { document } = render("repeatable-fieldset", {
            legend: "Rows",
            name: "rows",
            items: [],
            max: null,
            addLabel: "Add",
        });
        const add = document.querySelector(".repeatable-fieldset-add");
        expect(add.disabled).toBe(false);
        expect(add.name).toBe("rows-add");
        expect(add.hasAttribute("formnovalidate")).toBe(true);
    });
    it("keeps the submitted row index and edited values even if an unfinished field is invalid", () => {
        const { document } = render("repeatable-fieldset", {
            legend: "Rows",
            name: "rows",
            items,
            addLabel: "Add",
        });
        const form = document.createElement("form");
        form.append(document.querySelector("fieldset"));
        document.body.append(form);
        const [first, second] = form.querySelectorAll("input");
        first.value = "edited";
        second.required = true;
        const remove = form.querySelectorAll("button")[1];
        expect(remove.hasAttribute("formnovalidate")).toBe(true);
        const values = new document.defaultView.FormData(form, remove);
        expect([...values]).toEqual([
            ["medicine-0", "edited"],
            ["medicine-1", ""],
            ["rows-remove", "1"],
        ]);
    });

    it("min leaves out the remove buttons; max disables the add button", () => {
        const { document } = render("repeatable-fieldset", {
            legend: "Medicines",
            name: "medicines",
            addLabel: "Add another medicine",
            items: [items[0]],
            min: 1,
            max: 1,
        });
        expect(document.querySelector(".repeatable-fieldset-remove")).toBeNull();
        expect(document.querySelector(".repeatable-fieldset-add").hasAttribute("disabled")).toBe(
            true,
        );
    });
    it("omits disabled rows and restores index zero even when both values match", () => {
        const { document } = render("repeatable-fieldset", {
            legend: "Medicines",
            name: "medicines",
            addLabel: "Add",
            items,
        });
        const form = document.body.appendChild(document.createElement("form"));
        const group = form.appendChild(document.querySelector("fieldset.repeatable-fieldset"));
        const row = group.querySelector(".repeatable-fieldset-item");
        const remove = row.querySelector(".repeatable-fieldset-remove");
        for (const field of group.querySelectorAll("input")) field.value = "Same";
        const entries = () => [...new document.defaultView.FormData(form, remove)];
        row.disabled = true;
        const disabledRow = entries();
        row.disabled = false;
        group.disabled = true;
        const disabledGroup = entries();
        group.disabled = false;
        expect([disabledRow, disabledGroup, entries()]).toEqual([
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
