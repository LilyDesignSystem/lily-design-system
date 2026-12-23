import { render, screen } from "@testing-library/vue";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { nextTick } from "vue";

import Subject from "../../components/SwitchButton.vue";

describe("SwitchButton", () => {
    test("renders with switch role", () => {
        render(Subject, { props: { label: "Toggle" } });
        expect(screen.getByRole("switch")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Enable notifications" } });
        expect(screen.getByLabelText("Enable notifications")).toBeTruthy();
    });

    test("has aria-checked false by default", () => {
        render(Subject, { props: { label: "Toggle" } });
        expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("false");
    });

    test("toggles on click", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Toggle" } });
        const sw = screen.getByRole("switch");
        await user.click(sw);
        expect(sw.getAttribute("aria-checked")).toBe("true");
    });

    test("toggles on space key", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Toggle" } });
        const sw = screen.getByRole("switch");
        sw.focus();
        await user.keyboard(" ");
        expect(sw.getAttribute("aria-checked")).toBe("true");
    });

    test("supports disabled", () => {
        render(Subject, { props: { label: "Toggle", disabled: true } });
        expect((screen.getByRole("switch") as HTMLButtonElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "T", "data-testid": "sw" } });
        expect(screen.getByTestId("sw")).toBeTruthy();
    });

    // P96-T45: with a name, the switch is a form field, as a checkbox is.
    test("with a name, the form sends name=value while on and nothing while off or disabled", async () => {
        const user: UserEvent = userEvent.setup();
        const form = document.createElement("form");
        document.body.append(form);
        const { rerender } = render(Subject, {
            container: form,
            props: { label: "Reminders", name: "reminders", value: "yes" },
        });
        expect(new FormData(form).get("reminders")).toBeNull();
        await user.click(screen.getByRole("switch"));
        expect(new FormData(form).get("reminders")).toBe("yes");
        await rerender({ label: "Reminders", name: "reminders", value: "yes", disabled: true });
        expect(new FormData(form).get("reminders")).toBeNull();
        form.remove();
    });

    test("the value defaults to on, as a checkbox's", () => {
        const form = document.createElement("form");
        document.body.append(form);
        render(Subject, {
            container: form,
            props: { label: "Reminders", name: "reminders", checked: true },
        });
        expect(new FormData(form).get("reminders")).toBe("on");
        form.remove();
    });

    test("a form reset puts the switch back to the state it was given first", async () => {
        const user: UserEvent = userEvent.setup();
        const form = document.createElement("form");
        document.body.append(form);
        render(Subject, { container: form, props: { label: "Reminders", name: "reminders" } });
        const sw = screen.getByRole("switch");
        await user.click(sw);
        expect(sw.getAttribute("aria-checked")).toBe("true");
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        await nextTick();
        expect(sw.getAttribute("aria-checked")).toBe("false");
        expect(new FormData(form).get("reminders")).toBeNull();
        form.remove();
    });

    test("without a name there is no form field inside the button", () => {
        render(Subject, { props: { label: "Reminders" } });
        expect(screen.getByRole("switch").querySelector("input")).toBeNull();
    });
});

test("a toggle in the reset task starts from the restored state and survives the timer", async () => {
    const form = document.createElement("form");
    document.body.append(form);
    render(Subject, { container: form, props: { label: "Reminders", name: "r" } });
    const sw = form.querySelector("button")!;
    const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        await nextTick();
    };
    try {
        sw.click();
        await settle();
        expect(sw.getAttribute("aria-checked")).toBe("true");
        form.reset();
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        sw.click();
        await settle();
        expect(sw.getAttribute("aria-checked")).toBe("true");
        expect(new FormData(form).get("r")).toBe("on");
        form.reset();
        await settle();
        expect(new FormData(form).get("r")).toBeNull();
    } finally {
        form.remove();
    }
});

test("Space respects composition, repeat and a cancelled click", async () => {
    render(Subject, { props: { label: "Reminders" } });
    const sw = screen.getByRole("switch");
    const space = (options: KeyboardEventInit = {}) =>
        sw.dispatchEvent(
            new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true, ...options }),
        );
    let clicks = 0;
    sw.addEventListener("click", () => clicks++);
    space({ isComposing: true });
    space({ keyCode: 229 });
    space({ repeat: true });
    expect(clicks).toBe(0);
    sw.addEventListener("click", (event) => event.preventDefault(), { capture: true, once: true });
    space();
    await nextTick();
    expect(clicks).toBe(1);
    expect(sw.getAttribute("aria-checked")).toBe("false");
    space();
    await nextTick();
    expect(clicks).toBe(2);
    expect(sw.getAttribute("aria-checked")).toBe("true");
});
