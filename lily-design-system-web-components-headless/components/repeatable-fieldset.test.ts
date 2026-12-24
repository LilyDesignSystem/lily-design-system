import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test } from "vitest";

import { RepeatableFieldset } from "./repeatable-fieldset.js";

if (!customElements.get("lily-repeatable-fieldset"))
    customElements.define("lily-repeatable-fieldset", RepeatableFieldset);

afterEach(() => {
    document.body.innerHTML = "";
});

const make = (attrs: string) => {
    document.body.innerHTML = `<lily-repeatable-fieldset legend="Medicines" item-legend="Medicine {n}" add-label="Add another medicine" remove-label="Remove medicine {n}" added-label="Medicine {n} added" removed-label="Medicine {n} removed" ${attrs}><template><label>Name <input name="medicine[]"></label></template></lily-repeatable-fieldset>`;
    return document.querySelector("lily-repeatable-fieldset") as RepeatableFieldset;
};
const items = () =>
    [...document.querySelectorAll(".repeatable-fieldset-item")] as HTMLFieldSetElement[];
const legends = () => items().map((el) => el.querySelector("legend")?.textContent);
const add = () => document.querySelector(".repeatable-fieldset-add") as HTMLButtonElement;

describe("RepeatableFieldset", () => {
    test("Enter adds the first row, then Tab and Space remove it and return to Add", async () => {
        make('count="0"');
        const user = userEvent.setup();
        const root = document.querySelector(".repeatable-fieldset")!;
        const addButton = root.querySelector<HTMLButtonElement>(".repeatable-fieldset-add")!;
        addButton.focus();
        await user.keyboard("{Enter}");

        expect(root.getAttribute("data-count")).toBe("1");
        expect(document.activeElement).toBe(root.querySelector("input"));
        expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe("Medicine 1 added");
        await user.tab();
        expect(document.activeElement).toBe(root.querySelector(".repeatable-fieldset-remove"));
        await user.keyboard(" ");

        expect(root.getAttribute("data-count")).toBe("0");
        expect(document.activeElement).toBe(addButton);
        expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe(
            "Medicine 1 removed",
        );
    });

    test("prevented add and remove actions leave the count and status untouched", async () => {
        make('count="1"');
        const root = document.querySelector(".repeatable-fieldset")!;
        for (const kind of ["add", "remove"]) {
            const control = root.querySelector<HTMLButtonElement>(".repeatable-fieldset-" + kind)!;
            control.addEventListener("click", (event) => event.preventDefault(), {
                once: true,
                capture: true,
            });
            control.click();
            expect(root.getAttribute("data-count")).toBe("1");
            expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe("");
        }
    });

    test("invalid counts cannot create fractional or unbounded rows", () => {
        const host = make('count="2.5" min="1.5"');
        expect(host.count).toBe(1);
        host.setAttribute("min", "3.1");
        expect(host.count).toBe(1);
        host.setAttribute("max", "Infinity");
        expect(add().disabled).toBe(true);
        host.setAttribute("max", "2");
        expect(add().disabled).toBe(false);
    });

    test("a detached remove control cannot report a negative index or steal focus", () => {
        const host = make('count="3"');
        const moves: number[] = [];
        host.addEventListener("remove", (event) => moves.push((event as CustomEvent).detail.index));
        const remove = items()[0].querySelector("button")!;
        remove.click();
        const field = items()[0].querySelector("input")!;
        field.focus();
        remove.click();
        expect(moves).toEqual([0]);
        expect(document.activeElement).toBe(field);
        expect(host.count).toBe(2);
    });
    test("the first usable field gets focus, falling back to its row when none is available", () => {
        const host = make('count="0"');
        const template = host.querySelector("template")!;
        template.innerHTML =
            '<input type="hidden"><input disabled><span hidden><input></span><div inert><input></div><textarea></textarea>';
        add().click();
        expect(document.activeElement).toBe(items()[0].querySelector("textarea"));
        template.innerHTML = '<input type="hidden">';
        add().click();
        expect(document.activeElement).toBe(items()[1]);
    });

    test("add appends a clone of the template, renumbers, announces, and moves focus to its first field", () => {
        make('count="1"');
        add().click();
        expect(legends()).toEqual(["Medicine 1", "Medicine 2"]);
        expect(document.activeElement).toBe(items()[1].querySelector("input"));
        expect(document.querySelector('[role="status"]')?.textContent).toBe("Medicine 2 added");
    });

    test("remove takes out that item, keeps the others' values, and moves focus to the add button", () => {
        make('count="3"');
        items().forEach(
            (item, i) =>
                ((item.querySelector("input") as HTMLInputElement).value = ["A", "B", "C"][i]),
        );
        (items()[1].querySelector(".repeatable-fieldset-remove") as HTMLButtonElement).click();
        expect(legends()).toEqual(["Medicine 1", "Medicine 2"]);
        expect(
            items().map((item) => (item.querySelector("input") as HTMLInputElement).value),
        ).toEqual(["A", "C"]);
        expect(items()[1].querySelector(".repeatable-fieldset-remove")?.textContent).toBe(
            "Remove medicine 2",
        );
        expect(document.activeElement).toBe(add());
    });

    test("min hides the remove buttons; max disables the add button", () => {
        make('count="1" min="1" max="1"');
        expect(
            (items()[0].querySelector(".repeatable-fieldset-remove") as HTMLButtonElement).hidden,
        ).toBe(true);
        expect(add().disabled).toBe(true);
    });
});

describe("RepeatableFieldset follows its attributes (P50-T28)", () => {
    test("shows a change to its labels, min, max and class, keeping the items", () => {
        const host = make('count="2"');
        (items()[0].querySelector("input") as HTMLInputElement).value = "Aspirin";
        host.setAttribute("legend", "Your medicines");
        host.setAttribute("item-legend", "Item {n}");
        host.setAttribute("add-label", "Add one more");
        host.setAttribute("min", "3");
        host.setAttribute("max", "3");
        host.setAttribute("class", "wide");
        const root = host.querySelector("fieldset.repeatable-fieldset") as HTMLFieldSetElement;
        expect(root.className).toBe("repeatable-fieldset wide");
        expect(root.querySelector(":scope > legend")?.textContent).toBe("Your medicines");
        expect(add().textContent).toBe("Add one more");
        expect(legends()).toEqual(["Item 1", "Item 2", "Item 3"]);
        expect((items()[0].querySelector("input") as HTMLInputElement).value).toBe("Aspirin");
        expect(add().disabled).toBe(true);
        host.removeAttribute("added-label");
        host.removeAttribute("removed-label");
        expect(document.querySelector('[role="status"]')).toBeNull();
    });
});

test("inactive groups reject synthetic actions without announcing or changing rows", () => {
    const host = make('count="1"');
    const group = host.querySelector("fieldset")!;
    for (const attribute of ["inert", "hidden"]) {
        group.setAttribute(attribute, "");
        add().dispatchEvent(new MouseEvent("click", { bubbles: true }));
        expect(host.count).toBe(1);
        group
            .querySelector(".repeatable-fieldset-remove")!
            .dispatchEvent(new MouseEvent("click", { bubbles: true }));
        expect(host.count).toBe(1);
        expect(group.querySelector("[role=status]")!.textContent).toBe("");
        group.removeAttribute(attribute);
    }
    add().click();
    expect(host.count).toBe(2);
});
