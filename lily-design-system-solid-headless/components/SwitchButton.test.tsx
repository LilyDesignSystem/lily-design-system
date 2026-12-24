import { render, screen } from "@solidjs/testing-library";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { createSignal, flush } from "solid-js";
import { describe, expect, test } from "vitest";

import Subject from "./SwitchButton";

describe("SwitchButton", () => {
    test("renders with switch role", () => {
        render(() => <Subject label="Toggle" />);
        expect(screen.getByRole("switch")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(() => <Subject label="Enable notifications" />);
        expect(screen.getByLabelText("Enable notifications")).toBeTruthy();
    });

    test("has aria-checked false by default", () => {
        render(() => <Subject label="Toggle" />);
        expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("false");
    });

    test("toggles on click", async () => {
        const user: UserEvent = userEvent.setup();
        render(() => <Subject label="Toggle" />);
        const sw = screen.getByRole("switch");
        await user.click(sw);
        expect(sw.getAttribute("aria-checked")).toBe("true");
    });

    test("toggles on space key", async () => {
        const user: UserEvent = userEvent.setup();
        render(() => <Subject label="Toggle" />);
        const sw = screen.getByRole("switch");
        sw.focus();
        await user.keyboard(" ");
        expect(sw.getAttribute("aria-checked")).toBe("true");
    });

    test("a render between a form reset and its restoration does not lose the reset (P99-T15)", async () => {
        const [props, setProps] = createSignal<{ label: string; name: string; class?: string }>({
            label: "Toggle",
            name: "on",
        });
        const { container } = render(() => (
            <form>
                <Subject {...props()} />
            </form>
        ));
        const form = container.querySelector("form")!;
        await userEvent.setup().click(screen.getByRole("switch"));
        expect(new FormData(form).has("on")).toBe(true);
        form.reset();
        setProps({ label: "Toggle", name: "on", class: "changed" });
        flush();
        await new Promise((resolve) => setTimeout(resolve, 0));
        flush();
        expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("false");
        expect(new FormData(form).has("on")).toBe(false);
    });

    test("supports disabled", () => {
        render(() => (
            <Subject
                label="Toggle"
                disabled
            />
        ));
        expect((screen.getByRole("switch") as HTMLButtonElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(() => (
            <Subject
                label="T"
                data-testid="sw"
            />
        ));
        expect(screen.getByTestId("sw")).toBeTruthy();
    });

    // P96-T45: with a name, the switch is a form field, as a checkbox is.
    test("with a name, the form sends name=value while on and nothing while off or disabled", async () => {
        const user: UserEvent = userEvent.setup();
        const [disabled, setDisabled] = createSignal(false);
        const { container } = render(() => (
            <form>
                <Subject
                    label="Reminders"
                    name="reminders"
                    value="yes"
                    disabled={disabled()}
                />
            </form>
        ));
        const form = container.querySelector("form")!;
        expect(new FormData(form).get("reminders")).toBeNull();
        await user.click(screen.getByRole("switch"));
        expect(new FormData(form).get("reminders")).toBe("yes");
        setDisabled(true);
        flush();
        expect(new FormData(form).get("reminders")).toBeNull();
    });

    test("the value defaults to on, as a checkbox's", () => {
        const { container } = render(() => (
            <form>
                <Subject
                    label="Reminders"
                    name="reminders"
                    checked
                />
            </form>
        ));
        expect(new FormData(container.querySelector("form")!).get("reminders")).toBe("on");
    });

    test("a form reset puts the switch back to the state it was given first", async () => {
        const user: UserEvent = userEvent.setup();
        const changes: boolean[] = [];
        const { container } = render(() => (
            <form>
                <Subject
                    label="Reminders"
                    name="reminders"
                    onChange={(v) => changes.push(v)}
                />
            </form>
        ));
        const form = container.querySelector("form")!;
        const sw = screen.getByRole("switch");
        await user.click(sw);
        expect(sw.getAttribute("aria-checked")).toBe("true");
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        flush();
        expect(sw.getAttribute("aria-checked")).toBe("false");
        expect(new FormData(form).get("reminders")).toBeNull();
        expect(changes).toEqual([true, false]);
    });

    test("without a name there is no form field inside the button", () => {
        render(() => <Subject label="Reminders" />);
        expect(screen.getByRole("switch").querySelector("input")).toBeNull();
    });
});

test("a toggle in the reset task starts from the restored state and survives the timer", async () => {
    const { container, unmount } = render(() => (
        <form>
            <Subject
                label="Reminders"
                name="r"
            />
        </form>
    ));
    const form = container.querySelector("form")!;
    const sw = form.querySelector("button")!;
    const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        flush();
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
        unmount();
    }
});

test("Space respects composition, repeat and a cancelled click", () => {
    render(() => <Subject label="Reminders" />);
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
    flush();
    expect(clicks).toBe(1);
    expect(sw.getAttribute("aria-checked")).toBe("false");
    space();
    flush();
    expect(clicks).toBe(2);
    expect(sw.getAttribute("aria-checked")).toBe("true");
});
