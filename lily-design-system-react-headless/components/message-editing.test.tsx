import type { FormEvent } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import ChatComposer from "./ChatComposer";
import Editable from "./Editable";
const view = (
    onSend: (value: string) => void,
    onSubmit: (event: FormEvent<HTMLFormElement>) => void,
) =>
    render(
        <ChatComposer
            label="Message"
            sendLabel="Send"
            stopLabel="Stop"
            value="Draft"
            onSend={onSend}
            onSubmit={onSubmit}
        />,
    );
const edit = () =>
    render(
        <Editable
            label="Title"
            editing
            value="Budget"
        />,
    );
test("Enter goes through the send button's validity checks and submit event", async () => {
    const onSend = vi.fn();
    const submit = vi.fn();
    const { getByRole, container } = view(onSend, submit);
    const form = container.querySelector("form")!;
    const input = getByRole("textbox");
    const check = form.appendChild(document.createElement("input"));
    check.required = true;
    await fireEvent.keyDown(input, { key: "Enter" });
    expect(onSend).not.toHaveBeenCalled();
    check.value = "ready";
    await fireEvent.keyDown(input, { key: "Enter" });
    expect(submit).toHaveBeenCalledOnce();
    expect(onSend).toHaveBeenCalledExactlyOnceWith("Draft");
});
test("cancelled submissions leave the message unsent", async () => {
    const onSend = vi.fn();
    const { getByRole } = view(onSend, (event) => event.preventDefault());
    await fireEvent.keyDown(getByRole("textbox"), { key: "Enter" });
    await fireEvent.click(getByRole("button"));
    expect(onSend).not.toHaveBeenCalled();
});
test("holding down Enter cannot send the same draft repeatedly", async () => {
    const onSend = vi.fn();
    const { getByRole } = view(onSend, vi.fn());
    await fireEvent.keyDown(getByRole("textbox"), { key: "Enter", repeat: true });
    expect(onSend).not.toHaveBeenCalled();
});
test("composition Enter keeps an inline editor open", async () => {
    const { getByRole } = edit();
    const field = getByRole("textbox");
    await fireEvent.keyDown(field, { key: "Enter", keyCode: 229 });
    expect(getByRole("textbox")).toBe(field);
});

test("an uncontrolled draft survives a settings change and clears on form reset", async () => {
    const display = (maxRows: number) => (
        <ChatComposer
            label="Message"
            sendLabel="Send"
            stopLabel="Stop"
            maxRows={maxRows}
        />
    );
    const { getByRole, rerender } = render(display(5));
    const field = getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(field, { target: { value: "Line 1\nLine 2" } });
    rerender(display(1));
    expect(field.rows).toBe(1);
    expect(field.value).toBe("Line 1\nLine 2");
    field.form!.reset();
    await waitFor(() => expect(field.value).toBe(""));
});
test("the editor commits locally and restores focus when the edit ends", () => {
    const { getByRole } = render(
        <Editable
            label="Title"
            value="Budget"
        />,
    );
    fireEvent.click(getByRole("button"));
    const input = getByRole("textbox");
    expect(document.activeElement).toBe(input);
    fireEvent.change(input, { target: { value: "Revised" } });
    fireEvent.keyDown(input, { key: "Enter" });
    const button = getByRole("button");
    expect(button.textContent).toBe("Revised");
    expect(document.activeElement).toBe(button);
});
