import { afterEach, describe, expect, test } from "vitest";
import userEvent from "@testing-library/user-event";

import { BodyMap } from "./body-map.js";

if (!customElements.get("lily-body-map")) customElements.define("lily-body-map", BodyMap);

afterEach(() => {
    document.body.innerHTML = "";
});

describe("BodyMap", () => {
    test("a fieldset with a hidden drawing; Space and a shape click toggle checkboxes", async () => {
        const user = userEvent.setup();
        document.body.innerHTML = `<lily-body-map label="Where is the pain?" name="sites" regions='[{"id":"head","label":"Head"},{"id":"left-arm","label":"Left arm"}]'><svg viewBox="0 0 10 10"><circle data-region="head" r="2"></circle><rect data-region="left-arm" width="2" height="4"></rect></svg></lily-body-map>`;
        const host = document.querySelector("lily-body-map") as BodyMap;
        expect(document.querySelector("fieldset.body-map legend")?.textContent).toBe(
            "Where is the pain?",
        );
        expect(document.querySelector(".body-map-figure")?.getAttribute("aria-hidden")).toBe(
            "true",
        );
        const head = document.querySelector('input[value="head"]') as HTMLInputElement;
        head.focus();
        await user.keyboard(" ");
        expect(host.selected).toEqual(["head"]);
        expect(
            document.querySelector('circle[data-region="head"]')?.getAttribute("data-selected"),
        ).toBe("true");
        await user.click(document.querySelector('rect[data-region="left-arm"]') as Element);
        expect(host.selected).toEqual(["head", "left-arm"]);
        expect(document.querySelectorAll('input[name="sites"]:checked')).toHaveLength(2);
    });
});

describe("BodyMap follows its attributes (P50-T28)", () => {
    test("builds the regions again, keeping what the person ticked", () => {
        document.body.innerHTML = `<lily-body-map label="Old" regions='[{"id":"head","label":"Head"},{"id":"chest","label":"Chest"}]' selected='["head"]'><svg><circle data-region="head"></circle><rect data-region="knee"></rect></svg></lily-body-map>`;
        const host = document.querySelector("lily-body-map") as BodyMap;
        const box = (id: string) =>
            document.querySelector(`input[value="${id}"]`) as HTMLInputElement;
        box("chest").checked = true;
        host.setAttribute("label", "Where does it hurt?");
        host.setAttribute(
            "regions",
            '[{"id":"head","label":"Head"},{"id":"chest","label":"Chest"},{"id":"knee","label":"Knee"}]',
        );
        host.setAttribute("selected", '["knee"]');
        host.setAttribute("class", "wide");
        expect(document.querySelector("fieldset")?.className).toBe("body-map wide");
        expect(document.querySelector("legend")?.textContent).toBe("Where does it hurt?");
        expect(document.querySelectorAll(".body-map-regions input")).toHaveLength(3);
        expect(box("chest").checked).toBe(true);
        expect(box("head").checked).toBe(false);
        expect(box("knee").checked).toBe(true);
        expect(host.selected).toEqual(["chest", "knee"]);
        expect(document.querySelector('[data-region="knee"]')?.getAttribute("data-selected")).toBe(
            "true",
        );
        (document.querySelector('rect[data-region="knee"]') as Element).dispatchEvent(
            new MouseEvent("click", { bubbles: true }),
        );
        expect(box("knee").checked).toBe(false);
    });
});

test("the external form, checkboxes and drawing agree after cancellation, reset and immediate edits", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "map-owner";
    try {
        const host = document.createElement("lily-body-map") as BodyMap;
        host.setAttribute("form", form.id);
        host.setAttribute("name", "sites");
        host.setAttribute(
            "regions",
            '[{"id":"head","label":"Head"},{"id":"left-arm","label":"Left arm"}]',
        );
        host.setAttribute("selected", '["head"]');
        host.innerHTML = '<svg><circle data-region="head"/><rect data-region="left-arm"/></svg>';
        document.body.append(host);
        const group = document.querySelector<HTMLFieldSetElement>("fieldset.body-map")!;
        const [head, arm] = group.querySelectorAll<HTMLInputElement>("input");
        const shape = group.querySelector("rect")!;
        const clickShape = () =>
            shape.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        const check = (values: string[]) => {
            expect(new FormData(form).getAll("sites")).toEqual(values);
            expect([head.checked, arm.checked]).toEqual(
                ["head", "left-arm"].map((id) => values.includes(id)),
            );
            expect(
                [...group.querySelectorAll("[data-selected]")].map((node) =>
                    node.getAttribute("data-region"),
                ),
            ).toEqual(values);
            expect(host.selected).toEqual(values);
        };
        const settle = async (action: () => void) => {
            action();
            await new Promise((resolve) => setTimeout(resolve, 0));
        };
        check(["head"]);
        await settle(() => head.click());
        check([]);
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        await settle(() => form.reset());
        check([]);
        await settle(() => {
            form.reset();
            clickShape();
        });
        check(["head", "left-arm"]);
        await settle(() => {
            form.reset();
            head.click();
        });
        check([]);
        await settle(() => form.reset());
        check(["head"]);
        shape.addEventListener("click", (event) => event.preventDefault(), { once: true });
        await settle(clickShape);
        check(["head"]);
        group.disabled = true;
        await settle(clickShape);
        group.disabled = false;
        check(["head"]);
    } finally {
        form.remove();
    }
});

test("changing the owner and reconnecting keeps edits and follows only the new form", async () => {
    document.body.innerHTML = `<form id="a"></form><form id="b"></form><lily-body-map form="a" name="sites" regions='[{"id":"head","label":"Head"}]'><span data-region="head"></span></lily-body-map>`;
    const host = document.querySelector("lily-body-map") as BodyMap;
    const shape = host.querySelector("span")!;
    const [first, second] = document.forms;
    host.setAttribute("disabled", "");
    shape.click();
    expect(host.selected).toEqual([]);
    host.removeAttribute("disabled");
    shape.click();
    host.setAttribute("form", "b");
    host.remove();
    document.body.append(host);
    first.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(new FormData(first).has("sites")).toBe(false);
    expect(new FormData(second).getAll("sites")).toEqual(["head"]);
    expect(shape.dataset.selected).toBe("true");
    second.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(host.selected).toEqual([]);
    expect(shape.dataset.selected).toBeUndefined();
});
