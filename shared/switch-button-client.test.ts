// @vitest-environment jsdom
// The switch's toggle and form value for the catalogs with no framework (tasks.md P96-T45).
import { afterEach, expect, test } from "vitest";

import { autoInit, initSwitchButton } from "./switch-button-client.js";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
    document.body.innerHTML = "";
});

function mount(checked: boolean, field = true) {
    document.body.innerHTML = `<form id="f"><button class="switch-button" type="button" role="switch" aria-label="Reminders"
        aria-checked="${checked}">${field ? '<input type="hidden" name="reminders" value="yes" />' : ""}</button></form>`;
    return {
        form: document.getElementById("f") as HTMLFormElement,
        button: document.querySelector("button") as HTMLButtonElement,
    };
}

test("sends name=value while on, nothing while off or disabled", async () => {
    const { form, button } = mount(false);
    const handle = initSwitchButton(button);
    expect(new FormData(form).get("reminders")).toBeNull();
    button.click();
    expect(button.getAttribute("aria-checked")).toBe("true");
    expect(new FormData(form).get("reminders")).toBe("yes");
    button.disabled = true;
    await tick();
    expect(new FormData(form).get("reminders")).toBeNull();
    button.click();
    expect(button.getAttribute("aria-checked")).toBe("true");
    handle.dispose();
});

test("a form reset puts the switch back to its first state; a cancelled one does not", async () => {
    const { form, button } = mount(true);
    const handle = initSwitchButton(button);
    expect(new FormData(form).get("reminders")).toBe("yes");
    button.click();
    expect(new FormData(form).get("reminders")).toBeNull();
    form.reset();
    form.reset();
    await tick();
    expect(button.getAttribute("aria-checked")).toBe("true");
    expect(new FormData(form).get("reminders")).toBe("yes");

    button.click();
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await tick();
    expect(button.getAttribute("aria-checked")).toBe("false");

    handle.dispose();
    form.reset();
    await tick();
    expect(button.getAttribute("aria-checked")).toBe("false");
});

test("a switch with no name only toggles, and autoInit wires every switch", () => {
    const { form, button } = mount(false, false);
    const [handle] = autoInit();
    button.click();
    expect(button.getAttribute("aria-checked")).toBe("true");
    handle!.set(false);
    expect(button.getAttribute("aria-checked")).toBe("false");
    expect([...new FormData(form).keys()]).toEqual([]);
    handle!.dispose();
});

test("a click on a switch marked aria-disabled does nothing", () => {
    const { button } = mount(false);
    const handle = initSwitchButton(button);
    button.setAttribute("aria-disabled", "true");
    button.click();
    expect(button.getAttribute("aria-checked")).toBe("false");
    handle.dispose();
});

test("a click straight after a form reset toggles from the first state, and the reset does not undo it", async () => {
    const { form, button } = mount(false);
    const handle = initSwitchButton(button);
    button.click();
    expect(button.getAttribute("aria-checked")).toBe("true");
    form.reset();
    button.click();
    expect(button.getAttribute("aria-checked")).toBe("true");
    await tick();
    expect(button.getAttribute("aria-checked")).toBe("true");
    expect(new FormData(form).get("reminders")).toBe("yes");
    handle.dispose();
});
