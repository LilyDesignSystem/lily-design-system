import { render, screen } from "@testing-library/vue";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./MentionsInput.vue";

describe("MentionsInput", () => {
    test("renders root with mentions-input class", () => {
        const { container } = render(Subject, { props: { label: "Reply" } });

        const root: HTMLElement = container.firstElementChild as HTMLElement;
        expect(root.tagName).toBe("DIV");
        expect(root.classList.contains("mentions-input")).toBe(true);
    });

    test("aria-controls on the input points at the suggestions panel's id", () => {
        const { container } = render(Subject, { props: { label: "Reply" } });

        const input = container.querySelector("input") as HTMLElement;
        const panel = container.querySelector(".mentions-input-suggestions") as HTMLElement;
        expect(panel.id).toBeTruthy();
        expect(input.getAttribute("aria-controls")).toBe(panel.id);
    });

    test("default trigger char is @", () => {
        const { container } = render(Subject, { props: { label: "Reply" } });

        const root: HTMLElement = container.firstElementChild as HTMLElement;
        expect(root.getAttribute("data-trigger-char")).toBe("@");
    });

    test("custom trigger char", () => {
        const { container } = render(Subject, { props: { label: "Reply", triggerChar: "#" } });

        const root: HTMLElement = container.firstElementChild as HTMLElement;
        expect(root.getAttribute("data-trigger-char")).toBe("#");
    });

    test("inner input has combobox role and aria-label", () => {
        render(Subject, { props: { label: "Reply" } });

        const input: HTMLElement = screen.getByRole("combobox", { name: "Reply" });
        expect(input.tagName).toBe("INPUT");
    });

    test("input has aria-haspopup listbox and aria-autocomplete list", () => {
        render(Subject, { props: { label: "Reply" } });

        const input: HTMLElement = screen.getByRole("combobox");
        expect(input.getAttribute("aria-haspopup")).toBe("listbox");
        expect(input.getAttribute("aria-autocomplete")).toBe("list");
    });

    test("aria-expanded reflects expanded prop", () => {
        render(Subject, { props: { label: "Reply", expanded: true } });

        const input: HTMLElement = screen.getByRole("combobox");
        expect(input.getAttribute("aria-expanded")).toBe("true");
    });

    test("input value is bound", () => {
        render(Subject, { props: { label: "Reply", value: "Hello @bob" } });

        const input: HTMLInputElement = screen.getByRole("combobox") as HTMLInputElement;
        expect(input.value).toBe("Hello @bob");
    });

    test("placeholder is applied", () => {
        render(Subject, { props: { label: "Reply", placeholder: "Type @ to mention…" } });

        const input: HTMLElement = screen.getByRole("combobox");
        expect(input.getAttribute("placeholder")).toBe("Type @ to mention…");
    });

    test("input can be disabled", () => {
        render(Subject, { props: { label: "Reply", disabled: true } });

        const input: HTMLInputElement = screen.getByRole("combobox") as HTMLInputElement;
        expect(input.disabled).toBe(true);
    });

    test("renders suggestions slot content", () => {
        const { container } = render(Subject, {
            props: { label: "Reply", expanded: true },
            slots: { default: '<ul role="listbox"><li>alice</li></ul>' },
        });

        expect(container.textContent).toContain("alice");
    });

    test("suggestions panel is hidden when not expanded", () => {
        const { container } = render(Subject, { props: { label: "Reply" } });

        const panel: HTMLElement = container.querySelector(
            ".mentions-input-suggestions",
        ) as HTMLElement;
        expect(panel.hasAttribute("hidden")).toBe(true);
    });

    test("emits input event on typing", async () => {
        const user: UserEvent = userEvent.setup();
        const onInput = vi.fn();
        render(Subject, { props: { label: "Reply", onInput } });

        const input: HTMLElement = screen.getByRole("combobox");
        await user.type(input, "a");
        expect(onInput).toHaveBeenCalled();
    });

    // v-model works, as Svelte's bind:value does; `value` still works (tasks.md P96-T58).
    test("supports v-model", async () => {
        const user: UserEvent = userEvent.setup();
        const onUpdate = vi.fn();
        render(Subject, {
            props: { label: "Reply", modelValue: "hi", "onUpdate:modelValue": onUpdate },
        });
        const input = screen.getByRole("combobox") as HTMLInputElement;
        expect(input.value).toBe("hi");
        await user.type(input, "!");
        expect(onUpdate).toHaveBeenLastCalledWith("hi!");
    });

    test("an unbound field keeps what was typed when the suggestions open", async () => {
        const user: UserEvent = userEvent.setup();
        const { rerender } = render(Subject, { props: { label: "Reply" } });
        const input = screen.getByRole("combobox") as HTMLInputElement;
        await user.type(input, "@a");
        await rerender({ label: "Reply", expanded: true });
        expect(input.value).toBe("@a");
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
            label: "Reply",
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
        const { rerender } = render(Subject, { props: { label: "Reply", value: "one" } });
        const input = screen.getByRole("combobox") as HTMLInputElement;
        await rerender({ label: "Reply", value: "two" });
        expect(input.value).toBe("two");
        await rerender({ label: "Reply", value: undefined });
        expect(input.value).toBe("");
    });
});
