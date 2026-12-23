import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./Editable";

describe("Editable", () => {
    test("displays value as text by default", () => {
        render(
            <Subject
                label="Name"
                value="Alice"
            />,
        );
        expect(screen.getByText("Alice")).toBeTruthy();
    });

    test("the root is a div with the base class, holding a native button", () => {
        const { container } = render(
            <Subject
                label="Name"
                value="Alice"
                className="mine"
            />,
        );
        const root = container.querySelector(".editable")!;
        expect(root.tagName).toBe("DIV");
        expect(root.getAttribute("class")).toBe("editable mine");
        const button = screen.getByRole("button", { name: "Alice, Name" });
        expect(button.tagName).toBe("BUTTON");
        expect(button.getAttribute("type")).toBe("button");
        expect(button.className).toBe("editable-button");
    });

    test("the accessible name starts with the visible value (WCAG 2.5.3 label in name)", () => {
        render(
            <Subject
                label="Name"
                value="Alice"
            />,
        );
        expect(screen.getByRole("button").getAttribute("aria-label")).toBe("Alice, Name");
    });

    test("an empty value names the button by its label alone", () => {
        render(
            <Subject
                label="Name"
                value=""
            />,
        );
        expect(screen.getByRole("button", { name: "Name" })).toBeTruthy();
    });

    test("clicking activates edit mode", async () => {
        const user: UserEvent = userEvent.setup();
        render(
            <Subject
                label="Name"
                value="Alice"
            />,
        );
        await user.click(screen.getByRole("button"));
        const input = screen.getByLabelText("Name");
        expect(input.tagName).toBe("INPUT");
        expect(input.className).toBe("editable-input");
        expect(document.activeElement).toBe(input);
    });

    test("Space on the button, its own key, activates edit mode", async () => {
        const user: UserEvent = userEvent.setup();
        render(
            <Subject
                label="Name"
                value="Alice"
            />,
        );
        screen.getByRole("button").focus();
        await user.keyboard(" ");
        expect(screen.getByLabelText("Name").tagName).toBe("INPUT");
    });

    test("Enter confirms edit", async () => {
        const user: UserEvent = userEvent.setup();
        render(
            <Subject
                label="Name"
                value="Alice"
                editing
            />,
        );
        const input = screen.getByLabelText("Name") as HTMLInputElement;
        await user.clear(input);
        await user.type(input, "Bob");
        await user.keyboard("{Enter}");
        expect(screen.getByText("Bob")).toBeTruthy();
        expect(document.activeElement).toBe(screen.getByRole("button"));
    });

    test("Escape cancels edit", async () => {
        const user: UserEvent = userEvent.setup();
        render(
            <Subject
                label="Name"
                value="Alice"
                editing
            />,
        );
        const input = screen.getByLabelText("Name") as HTMLInputElement;
        await user.clear(input);
        await user.type(input, "Bob");
        await user.keyboard("{Escape}");
        expect(screen.getByText("Alice")).toBeTruthy();
        expect(document.activeElement).toBe(screen.getByRole("button"));
    });

    test("disabled prevents editing", async () => {
        const user: UserEvent = userEvent.setup();
        render(
            <Subject
                label="Name"
                value="Alice"
                disabled
            />,
        );
        await user.click(screen.getByRole("button"));
        // Should still be in display mode.
        expect(screen.getByRole("button")).toBeTruthy();
        expect(screen.queryByRole("textbox")).toBeNull();
    });

    test("disabled disables the button", () => {
        render(
            <Subject
                label="Name"
                value="Alice"
                disabled
            />,
        );
        expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(
            <Subject
                label="Name"
                value="A"
                data-testid="ed"
            />,
        );
        expect(screen.getByTestId("ed").tagName).toBe("DIV");
    });
});

test("a form reset discards only the draft and a cancelled reset preserves it", async () => {
    render(
        <form>
            <Subject
                label="Title"
                value="Budget"
            />
        </form>,
    );
    fireEvent.click(screen.getByRole("button"));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Forecast" } });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    fireEvent.click(screen.getByRole("button"));
    const field = screen.getByRole("textbox") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "Draft" } });
    const reset = () =>
        act(async () => {
            field.form!.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
    field.form!.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    await reset();
    expect(field.value).toBe("Draft");
    await reset();
    expect(field.value).toBe("Forecast");
    fireEvent.keyDown(field, { key: "Enter" });
    expect(screen.getByRole("button").textContent).toBe("Forecast");
});

test("an enclosing disabled fieldset prevents confirmation or cancellation", () => {
    const { container } = render(
        <fieldset>
            <Subject
                label="Title"
                value="Budget"
                editing
            />
        </fieldset>,
    );
    const field = screen.getByRole("textbox");
    const group = container.querySelector("fieldset")!;
    group.disabled = true;
    for (const key of ["Enter", "Escape"]) {
        fireEvent.keyDown(field, { key });
        expect(screen.queryByRole("textbox")).toBe(field);
    }
    group.disabled = false;
    fireEvent.keyDown(field, { key: "Escape" });
    expect(screen.queryByRole("textbox")).toBeNull();
});

test("a cancelled button click does not enter edit mode", () => {
    render(
        <div onClickCapture={(event) => event.preventDefault()}>
            <Subject
                label="Title"
                value="Budget"
            />
        </div>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(screen.queryByRole("textbox")).toBeNull();
});
