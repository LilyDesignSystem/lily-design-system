import { render, screen } from "@testing-library/vue";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./InputWithMask.vue";

const baseProps = {
    label: "Phone number",
    mask: "(___) ___-____",
};

describe("InputWithMask", () => {
    test("renders a wrapper div with input-with-mask class", () => {
        const { container } = render(Subject, { props: baseProps });

        const root: HTMLElement | null = container.querySelector(".input-with-mask");
        expect(root).toBeTruthy();
    });

    test("exposes the mask via data-mask attribute on the root", () => {
        const { container } = render(Subject, { props: baseProps });

        const root: HTMLElement | null = container.querySelector(".input-with-mask");
        expect(root?.getAttribute("data-mask")).toBe(baseProps.mask);
    });

    test("renders mask display as aria-hidden", () => {
        const { container } = render(Subject, { props: baseProps });

        const display: HTMLElement | null = container.querySelector(".input-with-mask-display");
        expect(display).toBeTruthy();
        expect(display?.getAttribute("aria-hidden")).toBe("true");
        expect(display?.textContent).toBe(baseProps.mask);
    });

    test("mask display appears before the input", () => {
        const { container } = render(Subject, { props: baseProps });

        const root: HTMLElement | null = container.querySelector(".input-with-mask");
        const children: Element[] = Array.from(root?.children ?? []);
        const displayIndex: number = children.findIndex((c) =>
            c.classList.contains("input-with-mask-display"),
        );
        const inputIndex: number = children.findIndex((c) =>
            c.classList.contains("input-with-mask-control"),
        );
        expect(displayIndex).toBeGreaterThanOrEqual(0);
        expect(inputIndex).toBeGreaterThan(displayIndex);
    });

    test("renders an input with aria-label", () => {
        render(Subject, { props: baseProps });

        const input: HTMLElement = screen.getByRole("textbox", { name: baseProps.label });
        expect(input).toBeTruthy();
    });

    test("input has the value prop", () => {
        render(Subject, { props: { ...baseProps, value: "555" } });

        const input: HTMLInputElement = screen.getByRole("textbox") as HTMLInputElement;
        expect(input.value).toBe("555");
    });

    test("input can be disabled", () => {
        render(Subject, { props: { ...baseProps, disabled: true } });

        const input: HTMLInputElement = screen.getByRole("textbox") as HTMLInputElement;
        expect(input.disabled).toBe(true);
    });

    test("input applies placeholder when provided", () => {
        render(Subject, { props: { ...baseProps, placeholder: "Enter number" } });

        const input: HTMLInputElement = screen.getByRole("textbox") as HTMLInputElement;
        expect(input.getAttribute("placeholder")).toBe("Enter number");
    });

    test("emits input event when user types", async () => {
        const user: UserEvent = userEvent.setup();
        const onInput = vi.fn();
        render(Subject, { props: { ...baseProps, onInput } });

        const input: HTMLElement = screen.getByRole("textbox");
        await user.type(input, "5");
        expect(onInput).toHaveBeenCalled();
    });

    // v-model works, as Svelte's bind:value does; `value` still works (tasks.md P96-T58).
    test("supports v-model, and keeps typed text through a re-render", async () => {
        const user: UserEvent = userEvent.setup();
        const onUpdate = vi.fn();
        const { rerender } = render(Subject, {
            props: { ...baseProps, modelValue: "1", "onUpdate:modelValue": onUpdate },
        });
        const input = screen.getByRole("textbox") as HTMLInputElement;
        expect(input.value).toBe("1");
        await user.type(input, "2");
        expect(onUpdate).toHaveBeenLastCalledWith("12");
        await rerender({ ...baseProps, modelValue: "12", placeholder: "later" });
        expect(input.value).toBe("12");
    });

    test("an unbound field keeps what was typed through a re-render", async () => {
        const user: UserEvent = userEvent.setup();
        const { rerender } = render(Subject, { props: baseProps });
        const input = screen.getByRole("textbox") as HTMLInputElement;
        await user.type(input, "55");
        await rerender({ ...baseProps, placeholder: "later" });
        expect(input.value).toBe("55");
    });

    test.each([
        ["v-model goes back to its first text, and says so", { modelValue: "one" }, "one", ["one"]],
        ["a value goes back to the current value", { value: "one" }, "one", []],
        ["an unbound field empties", {}, "", []],
    ])("form reset: %s", async (_name, bound, expected, emitted) => {
        const user: UserEvent = userEvent.setup();
        const onUpdate = vi.fn();
        const form = document.createElement("form");
        document.body.append(form);
        const props = {
            ...baseProps,
            ...bound,
            ...("modelValue" in bound ? { "onUpdate:modelValue": onUpdate } : {}),
        };
        render(Subject, { props, container: form.appendChild(document.createElement("div")) });
        const input = form.querySelector("input")!;
        await user.type(input, "X");
        onUpdate.mockClear();
        form.reset();
        await new Promise((done) => setTimeout(done, 10));
        expect(input.value).toBe(expected);
        expect(onUpdate.mock.calls.map(([text]) => text)).toEqual(emitted);
        form.remove();
    });

    test("follows a new value, and empties when it is taken away", async () => {
        const { rerender } = render(Subject, { props: { ...baseProps, value: "one" } });
        const input = screen.getByRole("textbox") as HTMLInputElement;
        await rerender({ ...baseProps, value: "two" });
        expect(input.value).toBe("two");
        await rerender({ ...baseProps, value: undefined });
        expect(input.value).toBe("");
    });
});
