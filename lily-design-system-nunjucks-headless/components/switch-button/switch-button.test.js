// @vitest-environment jsdom
// The macro's markup with switch-button.js: a form value while on, nothing while off, and a form reset (tasks.md P96-T45).
import { afterEach, expect, test } from "vitest";

import { render } from "../../test/render.js";
import { initSwitchButton } from "./switch-button.js";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
    document.body.innerHTML = "";
});

function mount(params) {
    const markup = render("switch-button", { label: "Reminders", ...params }).document.body
        .innerHTML;
    document.body.innerHTML = `<form id="f">${markup}</form>`;
    const form = document.getElementById("f");
    const button = form.querySelector("button");
    return { form, button, handle: initSwitchButton(button) };
}

test("the macro's name and value go on a hidden input inside the button, sent only while on", async () => {
    const { form, button, handle } = mount({ name: "reminders", value: "yes" });
    expect(button.hasAttribute("name")).toBe(false);
    expect(new FormData(form).get("reminders")).toBeNull();
    button.click();
    expect(new FormData(form).get("reminders")).toBe("yes");
    form.reset();
    await tick();
    expect(button.getAttribute("aria-checked")).toBe("false");
    expect(new FormData(form).get("reminders")).toBeNull();
    handle.dispose();
});

test("checked sends the default value, on; disabled sends nothing", () => {
    expect(new FormData(mount({ name: "reminders", checked: true }).form).get("reminders")).toBe(
        "on",
    );
    expect(
        new FormData(mount({ name: "reminders", checked: true, disabled: true }).form).get(
            "reminders",
        ),
    ).toBeNull();
});

test("form names the form the hidden input belongs to; no name renders no input", () => {
    const outside = render("switch-button", { label: "R", name: "r", form: "settings" }).document;
    expect(outside.querySelector("input").getAttribute("form")).toBe("settings");
    expect(render("switch-button", { label: "R" }).document.querySelector("input")).toBeNull();
});
