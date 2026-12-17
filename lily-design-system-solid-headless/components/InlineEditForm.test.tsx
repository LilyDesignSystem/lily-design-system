import { render, screen } from "@solidjs/testing-library";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./InlineEditForm";

describe("InlineEditForm", () => {
    test("hidden when not editing", () => {
        render(() => (
            <Subject
                label="Edit"
                editing={false}
            >
                Form
            </Subject>
        ));
        expect(screen.queryByRole("form")).toBeNull();
    });

    test("visible when editing", () => {
        render(() => (
            <Subject
                label="Edit"
                editing
            >
                Form
            </Subject>
        ));
        expect(screen.getByRole("form", { name: "Edit" })).toBeTruthy();
    });

    test("renders children", () => {
        render(() => (
            <Subject
                label="Edit"
                editing
            >
                My form
            </Subject>
        ));
        expect(screen.getByRole("form").textContent).toContain("My form");
    });

    test("calls onSubmit on form submit", async () => {
        const user: UserEvent = userEvent.setup();
        const handleSubmit = vi.fn();
        render(() => (
            <Subject
                label="Edit"
                editing
                onSubmit={handleSubmit}
            >
                <button type="submit">Save</button>
            </Subject>
        ));

        await user.click(screen.getByRole("button", { name: "Save" }));
        expect(handleSubmit).toHaveBeenCalledOnce();
    });

    test("calls onCancel on Escape", async () => {
        const user: UserEvent = userEvent.setup();
        const handleCancel = vi.fn();
        render(() => (
            <Subject
                label="Edit"
                editing
                onCancel={handleCancel}
            >
                Form
            </Subject>
        ));

        screen.getByRole("form").focus();
        await user.keyboard("{Escape}");
        expect(handleCancel).toHaveBeenCalledOnce();
    });

    test("passes through attributes", () => {
        render(() => (
            <Subject
                label="Edit"
                editing
                data-testid="ef"
            >
                C
            </Subject>
        ));
        expect(screen.getByTestId("ef")).toBeTruthy();
    });

    // P84-T4: an Escape a nested widget already handled (a combobox closing its list) is not a cancel.
    test("does not cancel on an Escape a nested widget handled", () => {
        const handleCancel = vi.fn();
        render(() => (
            <Subject
                label="Edit"
                editing
                onCancel={handleCancel}
            >
                Form
            </Subject>
        ));
        const form = screen.getByRole("form");
        const nested = document.createElement("input");
        form.append(nested);
        nested.addEventListener("keydown", (event) => event.preventDefault());
        nested.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(handleCancel).not.toHaveBeenCalled();
        expect(screen.getByRole("form")).toBeTruthy();
    });

    // P96-T16: inline creation keeps the form open after a submit, so the caller can start a fresh draft in the same
    // field, or keep a rejected value as typed.
    test("leaves edit mode on submit by default", async () => {
        const user: UserEvent = userEvent.setup();
        const handleChange = vi.fn();
        render(() => (
            <Subject
                label="Edit"
                editing
                onChange={handleChange}
            >
                <button type="submit">Save</button>
            </Subject>
        ));
        await user.click(screen.getByRole("button", { name: "Save" }));
        expect(handleChange).toHaveBeenCalledWith(false);
    });

    test("closeOnSubmit false keeps edit mode after a submit", async () => {
        const user: UserEvent = userEvent.setup();
        const handleChange = vi.fn();
        const handleSubmit = vi.fn();
        render(() => (
            <Subject
                label="Add"
                editing
                closeOnSubmit={false}
                onChange={handleChange}
                onSubmit={handleSubmit}
            >
                <button type="submit">Add</button>
            </Subject>
        ));
        await user.click(screen.getByRole("button", { name: "Add" }));
        expect(handleSubmit).toHaveBeenCalledOnce();
        expect(handleChange).not.toHaveBeenCalled();
        // The option is the component's, never an attribute on the <form>.
        expect(screen.getByRole("form", { name: "Add" }).hasAttribute("closeOnSubmit")).toBe(false);
    });

    test("closeOnSubmit false still cancels on Escape", async () => {
        const user: UserEvent = userEvent.setup();
        const handleChange = vi.fn();
        render(() => (
            <Subject
                label="Add"
                editing
                closeOnSubmit={false}
                onChange={handleChange}
            >
                Form
            </Subject>
        ));
        screen.getByRole("form").focus();
        await user.keyboard("{Escape}");
        expect(handleChange).toHaveBeenCalledWith(false);
    });
});
