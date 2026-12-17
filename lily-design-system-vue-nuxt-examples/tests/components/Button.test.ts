import { render, screen } from "@testing-library/vue";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "../../components/Button.vue";

describe("Button", () => {
    test("renders as a button", () => {
        render(Subject, { slots: { default: "Click me" } });

        const button: HTMLElement = screen.getByRole("button", { name: "Click me" });
        expect(button).toBeTruthy();
    });

    test("defaults to type button", () => {
        render(Subject, { slots: { default: "Click" } });

        const button: HTMLElement = screen.getByRole("button");
        expect(button.getAttribute("type")).toBe("button");
    });

    test("accepts submit type", () => {
        render(Subject, { props: { type: "submit" }, slots: { default: "Submit" } });

        const button: HTMLElement = screen.getByRole("button");
        expect(button.getAttribute("type")).toBe("submit");
    });

    test("can be disabled", () => {
        render(Subject, { props: { disabled: true }, slots: { default: "Disabled" } });

        const button: HTMLButtonElement = screen.getByRole("button") as HTMLButtonElement;
        expect(button.disabled).toBe(true);
    });

    test("handles click events", async () => {
        const user: UserEvent = userEvent.setup();
        const handleClick = vi.fn();
        render(Subject, { props: { onClick: handleClick }, slots: { default: "Click" } });

        const button: HTMLElement = screen.getByRole("button");
        await user.click(button);
        expect(handleClick).toHaveBeenCalledOnce();
    });

    test("does not fire click when disabled", async () => {
        const user: UserEvent = userEvent.setup();
        const handleClick = vi.fn();
        render(Subject, {
            props: { disabled: true, onClick: handleClick },
            slots: { default: "Disabled" },
        });

        const button: HTMLElement = screen.getByRole("button");
        await user.click(button);
        expect(handleClick).not.toHaveBeenCalled();
    });

    test("supports aria-pressed for toggle buttons", () => {
        render(Subject, { props: { pressed: true }, slots: { default: "Toggle" } });

        const button: HTMLElement = screen.getByRole("button");
        expect(button.getAttribute("aria-pressed")).toBe("true");
    });

    test("does not have aria-pressed when not a toggle button", () => {
        render(Subject, { slots: { default: "Normal" } });

        const button: HTMLElement = screen.getByRole("button");
        expect(button.getAttribute("aria-pressed")).toBeNull();
    });

    test("applies aria-label when label prop is provided", () => {
        render(Subject, { props: { label: "Close dialog" }, slots: { default: "X" } });

        const button: HTMLElement = screen.getByRole("button", { name: "Close dialog" });
        expect(button).toBeTruthy();
    });

    test("is focusable via keyboard", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { slots: { default: "Focus me" } });

        const button: HTMLElement = screen.getByRole("button");
        await user.tab();
        expect(document.activeElement).toBe(button);
    });

    test("activates via Enter key", async () => {
        const user: UserEvent = userEvent.setup();
        const handleClick = vi.fn();
        render(Subject, { props: { onClick: handleClick }, slots: { default: "Press Enter" } });

        const button: HTMLElement = screen.getByRole("button");
        await user.tab();
        await user.keyboard("{Enter}");
        expect(handleClick).toHaveBeenCalled();
    });

    test("activates via Space key", async () => {
        const user: UserEvent = userEvent.setup();
        const handleClick = vi.fn();
        render(Subject, { props: { onClick: handleClick }, slots: { default: "Press Space" } });

        const button: HTMLElement = screen.getByRole("button");
        await user.tab();
        await user.keyboard(" ");
        expect(handleClick).toHaveBeenCalled();
    });

    test("passes through additional HTML attributes", () => {
        render(Subject, {
            props: { "data-testid": "my-btn", id: "btn-1" },
            slots: { default: "Custom" },
        });

        const button: HTMLElement = screen.getByTestId("my-btn");
        expect(button.getAttribute("id")).toBe("btn-1");
    });

    test("a pending button keeps focus and a consumer guard ignores a second click", async () => {
        const user = userEvent.setup();
        let pending = false;
        const start = vi.fn();
        render(Subject, {
            props: {
                "aria-busy": "true",
                "aria-disabled": "true",
                onClick: () => {
                    if (pending) return;
                    pending = true;
                    start();
                },
            },
            slots: { default: "Saving" },
        });
        const button = screen.getByRole("button") as HTMLButtonElement;
        expect(button.disabled).toBe(false);
        expect(button.getAttribute("aria-busy")).toBe("true");
        expect(button.getAttribute("aria-disabled")).toBe("true");
        button.focus();
        await user.click(button);
        await user.click(button);
        expect(document.activeElement).toBe(button);
        expect(start).toHaveBeenCalledOnce();
    });

    // P96-T38: a theme's staff density (P96-T6) reads data-density on the <button> itself.
    test("passes data-density through to the button", () => {
        render(Subject, { attrs: { "data-density": "more" }, slots: { default: "Save" } });
        expect(screen.getByRole("button", { name: "Save" }).getAttribute("data-density")).toBe(
            "more",
        );
    });
});

describe("disabledFocusable (tasks.md P85-T15, P96-T35)", () => {
    test("stays focusable: aria-disabled, never the native disabled", () => {
        render(Subject, {
            props: { disabled: true, disabledFocusable: true },
            slots: { default: "Publish" },
        });
        const button = screen.getByRole("button") as HTMLButtonElement;
        expect(button.disabled).toBe(false);
        expect(button.getAttribute("aria-disabled")).toBe("true");
        button.focus();
        expect(document.activeElement).toBe(button);
    });

    test("a click, Enter or Space does nothing and focus stays", async () => {
        const user: UserEvent = userEvent.setup();
        const onClick = vi.fn();
        render(Subject, {
            props: { disabled: true, disabledFocusable: true, onClick },
            slots: { default: "Publish" },
        });
        const button = screen.getByRole("button");
        await user.click(button);
        button.focus();
        await user.keyboard("{Enter}");
        await user.keyboard(" ");
        expect(onClick).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(button);
    });

    test("a submit button does not submit its form", async () => {
        const user: UserEvent = userEvent.setup();
        const form = document.createElement("form");
        const submit = vi.fn((event: Event) => event.preventDefault());
        form.addEventListener("submit", submit);
        document.body.append(form);
        render(Subject, {
            container: form,
            props: { type: "submit", disabled: true, disabledFocusable: true },
            slots: { default: "Send" },
        });
        await user.click(screen.getByRole("button"));
        expect(submit).not.toHaveBeenCalled();
        form.remove();
    });

    test("it only modifies disabled: without disabled the button is ordinary, and it follows disabled back", async () => {
        const user: UserEvent = userEvent.setup();
        const onClick = vi.fn();
        const { rerender } = render(Subject, {
            props: { disabled: true, disabledFocusable: true, onClick },
            slots: { default: "Publish" },
        });
        const button = screen.getByRole("button");
        expect(button.getAttribute("aria-disabled")).toBe("true");
        await rerender({ disabled: false, disabledFocusable: true, onClick });
        expect(button.hasAttribute("aria-disabled")).toBe(false);
        await user.click(button);
        expect(onClick).toHaveBeenCalledOnce();
    });

    test("without it a click reaches the consumer and attributes pass through", async () => {
        const user: UserEvent = userEvent.setup();
        const onClick = vi.fn();
        render(Subject, {
            props: { onClick, class: "primary", "data-testid": "b" },
            slots: { default: "Publish" },
        });
        const button = screen.getByTestId("b");
        expect(button.className).toBe("button primary");
        await user.click(button);
        expect(onClick).toHaveBeenCalledOnce();
    });
});
