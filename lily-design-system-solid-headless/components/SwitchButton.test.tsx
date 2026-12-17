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
