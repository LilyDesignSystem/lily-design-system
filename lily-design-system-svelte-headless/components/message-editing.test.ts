import { fireEvent, render } from "@testing-library/svelte";
import { expect, test, vi } from "vitest";
import ChatComposer from "./ChatComposer/ChatComposer.svelte";
import Editable from "./Editable/Editable.svelte";
const view = (onSend: (value: string) => void, onsubmit: (event: SubmitEvent) => void) =>
    render(ChatComposer, {
        props: {
            label: "Message",
            sendLabel: "Send",
            stopLabel: "Stop",
            value: "Draft",
            onSend,
            onsubmit,
        },
    });
const edit = () => render(Editable, { props: { label: "Title", editing: true, value: "Budget" } });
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

test("row counts include carriage returns and cannot fall below one", async () => {
    const { getByRole, rerender } = render(ChatComposer, {
        props: {
            label: "Message",
            sendLabel: "Send",
            stopLabel: "Stop",
            value: "one\rtwo\r\nthree",
        },
    });
    const field = getByRole("textbox") as HTMLTextAreaElement;
    expect(field.rows).toBe(3);
    await rerender({ maxRows: 0 });
    expect(field.rows).toBe(1);
});
