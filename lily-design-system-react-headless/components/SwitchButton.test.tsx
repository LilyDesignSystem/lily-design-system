import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./SwitchButton";

describe("SwitchButton", () => {
    test("renders with switch role", () => {
        render(<Subject label="Toggle" />);
        expect(screen.getByRole("switch")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(<Subject label="Enable notifications" />);
        expect(screen.getByLabelText("Enable notifications")).toBeTruthy();
    });

    test("has aria-checked false by default", () => {
        render(<Subject label="Toggle" />);
        expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("false");
    });

    test("toggles on click", async () => {
        const user: UserEvent = userEvent.setup();
        render(<Subject label="Toggle" />);
        const sw = screen.getByRole("switch");
        await user.click(sw);
        expect(sw.getAttribute("aria-checked")).toBe("true");
    });

    test("toggles on space key", async () => {
        const user: UserEvent = userEvent.setup();
        render(<Subject label="Toggle" />);
        const sw = screen.getByRole("switch");
        sw.focus();
        await user.keyboard(" ");
        expect(sw.getAttribute("aria-checked")).toBe("true");
    });

    test("supports disabled", () => {
        render(
            <Subject
                label="Toggle"
                disabled
            />,
        );
        expect((screen.getByRole("switch") as HTMLButtonElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(
            <Subject
                label="T"
                data-testid="sw"
            />,
        );
        expect(screen.getByTestId("sw")).toBeTruthy();
    });
});

// P96-T45: with a name, the switch is a form field, as a checkbox is.
describe("SwitchButton as a form field (P96-T45)", () => {
    test("sends name=value while on, nothing while off or disabled, and the value defaults to on", async () => {
        const user: UserEvent = userEvent.setup();
        const { container, rerender } = render(
            <form>
                <Subject
                    label="Reminders"
                    name="reminders"
                    value="yes"
                />
            </form>,
        );
        const form = container.querySelector("form")!;
        expect(new FormData(form).get("reminders")).toBeNull();
        await user.click(screen.getByRole("switch"));
        expect(new FormData(form).get("reminders")).toBe("yes");
        rerender(
            <form>
                <Subject
                    label="Reminders"
                    name="reminders"
                    value="yes"
                    disabled
                />
            </form>,
        );
        expect(new FormData(form).get("reminders")).toBeNull();
        rerender(
            <form>
                <Subject
                    label="Reminders"
                    name="reminders"
                    checked
                />
            </form>,
        );
        expect(new FormData(form).get("reminders")).toBe("on");
    });

    test("a form reset puts the switch back to its first state and reports it", async () => {
        const user: UserEvent = userEvent.setup();
        const changes: boolean[] = [];
        const { container } = render(
            <form>
                <Subject
                    label="Reminders"
                    name="reminders"
                    onChange={(next) => changes.push(next)}
                />
            </form>,
        );
        const sw = screen.getByRole("switch");
        await user.click(sw);
        container.querySelector("form")!.reset();
        await waitFor(() => expect(sw.getAttribute("aria-checked")).toBe("false"));
        expect(changes).toEqual([true, false]);
    });

    test("without a name there is no form field inside the button", () => {
        render(<Subject label="Reminders" />);
        expect(screen.getByRole("switch").querySelector("input")).toBeNull();
    });
});

test("a forwarded type, role or checked state cannot override the switch or submit the form", async () => {
    const user = userEvent.setup();
    const submit = vi.fn((event: React.FormEvent<HTMLFormElement>) => event.preventDefault());
    const { getByRole } = render(
        <form
            aria-label="Preferences"
            onSubmit={submit}
        >
            <Subject
                label="Notify"
                name="notify"
                type="submit"
                role="button"
                aria-checked={true}
            />
        </form>,
    );
    const form = getByRole("form") as HTMLFormElement;
    const control = getByRole("switch");
    expect(control.getAttribute("aria-checked")).toBe("false");
    expect(new FormData(form).has("notify")).toBe(false);
    await user.click(control);
    expect(submit).not.toHaveBeenCalled();
    expect(control.getAttribute("aria-checked")).toBe("true");
    expect(new FormData(form).get("notify")).toBe("on");
});

test("a toggle in the reset task starts from the restored state and survives the timer", async () => {
    const { container, unmount } = render(
        <form>
            <Subject
                label="Reminders"
                name="r"
            />
        </form>,
    );
    const form = container.querySelector("form")!;
    const sw = form.querySelector("button")!;
    const settle = async () =>
        act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
    try {
        fireEvent.click(sw);
        await settle();
        expect(sw.getAttribute("aria-checked")).toBe("true");
        form.reset();
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        fireEvent.click(sw);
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
