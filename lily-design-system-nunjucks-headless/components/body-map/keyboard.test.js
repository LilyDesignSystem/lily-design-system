// @vitest-environment jsdom
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { render } from "../../test/render.js";

test("Tab and Space edit the external form and cancellation preserves the choices", async () => {
    const { html } = render("body-map", {
        label: "Pain",
        form: "owner",
        name: "sites",
        selected: ["head"],
        regions: [
            { id: "head", label: "Head" },
            { id: "arm", label: "Arm" },
        ],
    });
    document.body.innerHTML = '<form id="owner"></form><form>' + html + "</form>";
    const [form, outer] = document.forms;
    const user = userEvent.setup();
    const [head, arm] = document.querySelectorAll("input");
    await user.tab();
    expect(document.activeElement).toBe(head);
    await user.tab();
    expect(document.activeElement).toBe(arm);
    await user.keyboard(" ");
    expect(new FormData(form).getAll("sites")).toEqual(["head", "arm"]);
    expect(new FormData(outer).has("sites")).toBe(false);
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    expect(arm.checked).toBe(true);
    form.reset();
    expect(new FormData(form).getAll("sites")).toEqual(["head"]);
});
