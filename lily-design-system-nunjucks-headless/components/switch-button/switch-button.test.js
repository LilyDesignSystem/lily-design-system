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

test("a cancelled reset does not hide an earlier successful reset", async () => {
    const { button, form, handle } = mount({ name: "r" });
    button.click();
    form.reset();
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await tick();
    expect(new FormData(form).get("r")).toBeNull();
    handle.dispose();
});

test("a post-reset toggle or explicit set wins, and disposal cancels a pending reset", async () => {
    const { button, form, handle } = mount({ name: "r" });
    button.click();
    form.reset();
    button.click();
    await tick();
    expect(new FormData(form).get("r")).toBe("on");
    form.reset();
    handle.set(true);
    await tick();
    expect(new FormData(form).get("r")).toBe("on");
    form.reset();
    handle.dispose();
    await tick();
    expect(new FormData(form).get("r")).toBe("on");
});

test("the current external form owns resets and detaching the old owner drops pending work", async () => {
    const { button, form, handle } = mount({ name: "r" });
    const next = document.createElement("form");
    next.id = "new-owner";
    document.body.append(next);
    button.click();
    form.reset();
    button.querySelector("input").setAttribute("form", next.id);
    await tick();
    expect(new FormData(next).get("r")).toBe("on");
    next.reset();
    await tick();
    expect(new FormData(next).get("r")).toBeNull();
    handle.dispose();
});
