import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { test, expect, vi } from "vitest";
import PinInputDiv from "./PinInputDiv";
import TagInputDiv from "./TagInputDiv";
import OneTimePasswordInput from "./OneTimePasswordInput";
import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv";
import InputWithMask from "./InputWithMask";

function Code({ length }: { length: number }) {
    const [value, setValue] = useState("");
    return (
        <PinInputDiv
            label="PIN"
            value={value}
            onChange={setValue}
            length={length}
        />
    );
}
const digits = () => screen.getAllByRole("textbox") as HTMLInputElement[];
const values = () => digits().map((digit) => digit.value);
test("a controlled PIN keeps gaps through an echo and a resize", () => {
    const { rerender } = render(<Code length={4} />);
    fireEvent.change(digits()[2], { target: { value: "7" } });
    rerender(<Code length={5} />);
    expect(values()).toEqual(["", "", "7", "", ""]);
});
test("a paste fills only the remaining PIN positions and reports the combined digits once", () => {
    const onChange = vi.fn();
    render(
        <PinInputDiv
            label="PIN"
            value="1234"
            onChange={onChange}
        />,
    );
    fireEvent.paste(digits()[1], { clipboardData: { getData: () => " 0987 " } });
    expect(values()).toEqual(["1", "0", "9", "8"]);
    expect(onChange).toHaveBeenCalledExactlyOnceWith("1098");
    expect(document.activeElement).toBe(digits()[3]);
});
test("a PIN replacement from the parent changes the boxes without reporting a user edit", () => {
    const onChange = vi.fn();
    const { rerender } = render(
        <PinInputDiv
            value="12"
            label="PIN"
            onChange={onChange}
        />,
    );
    rerender(
        <PinInputDiv
            value="0321"
            label="PIN"
            onChange={onChange}
        />,
    );
    expect(values()).toEqual(["0", "3", "2", "1"]);
    expect(onChange).not.toHaveBeenCalled();
});
test("missing positional names fall back to the PIN group even when they contain spaces", () => {
    render(
        <PinInputDiv
            label="PIN"
            digitLabel={() => "  "}
        />,
    );
    expect(screen.getAllByRole("textbox", { name: "PIN" })).toHaveLength(4);
});
test("a PIN keeps its digits when Backspace is part of composition", () => {
    render(
        <PinInputDiv
            label="PIN"
            value="1234"
        />,
    );
    expect(fireEvent.keyDown(digits()[0], { key: "Backspace", keyCode: 229 })).toBe(true);
    expect(values()).toEqual(["1", "2", "3", "4"]);
});
test("a disabled fieldset blocks editing and pasting into a PIN", () => {
    const onChange = vi.fn();
    render(
        <fieldset disabled>
            <PinInputDiv
                label="PIN"
                value="1234"
                onChange={onChange}
            />
        </fieldset>,
    );
    const first = digits()[0];
    fireEvent.change(first, { target: { value: "7" } });
    fireEvent.paste(first, { clipboardData: { getData: () => "89" } });
    fireEvent.keyDown(first, { key: "Backspace" });
    expect(onChange).not.toHaveBeenCalled();
    expect(values()).toEqual(["1", "2", "3", "4"]);
});
test("the Enter that confirms composition leaves the tag draft unchanged", () => {
    const onAdd = vi.fn();
    render(
        <TagInputDiv
            label="Topic"
            value="Red"
            onAdd={onAdd}
        />,
    );
    expect(fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter", keyCode: 229 })).toBe(
        true,
    );
    expect(onAdd).not.toHaveBeenCalled();
});
test("a disabled fieldset blocks pasted tags and Enter", () => {
    const onAdd = vi.fn();
    render(
        <fieldset disabled>
            <TagInputDiv
                label="Topic"
                value="Red"
                onAdd={onAdd}
                parse={(text) => text.split(",")}
            />
        </fieldset>,
    );
    const field = screen.getByRole("textbox");
    fireEvent.paste(field, { clipboardData: { getData: () => "Green,Blue" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onAdd).not.toHaveBeenCalled();
});
test("inner attributes cannot unlock or change the type of a disabled tag field", () => {
    render(
        <TagInputDiv
            label="Topic"
            disabled
            inputAttributes={{ type: "hidden", className: "custom", disabled: false }}
        />,
    );
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(input.classList.contains("tag-input-div-field")).toBe(true);
    expect(input.classList.contains("custom")).toBe(true);
});
test("the code field stays textual for numeric keyboard hints and submits leading zeros", () => {
    render(
        <form>
            <OneTimePasswordInput
                name="code"
                label="Code"
                length={4}
                type="number"
                defaultValue="0123"
            />
        </form>,
    );
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.type).toBe("text");
    expect(input.inputMode).toBe("numeric");
    expect(new FormData(input.form!).get("code")).toBe("0123");
});
test("uncontrolled one-time codes and masked fields remain editable after a rerender", () => {
    const view = (label: string) => (
        <>
            <OneTimePasswordInput
                label="Code"
                length={4}
            />
            <InputWithMask
                label={label}
                mask="###"
            />
        </>
    );
    const { rerender } = render(view("Reference"));
    fireEvent.change(screen.getByLabelText("Code"), { target: { value: "0099" } });
    fireEvent.change(screen.getByLabelText("Reference"), { target: { value: "008" } });
    rerender(view("New reference"));
    expect(values()).toEqual(["0099", "008"]);
});
test("a revealed password is concealed by form reset", async () => {
    render(
        <form>
            <PasswordInputOrTextInputDiv
                label="Password"
                toggleLabel="Show password"
            />
        </form>,
    );
    const input = screen.getByLabelText("Password") as HTMLInputElement;
    fireEvent.click(screen.getByRole("button"));
    expect(input.type).toBe("text");
    input.form!.reset();
    await waitFor(() => expect(input.type).toBe("password"));
    expect(screen.getByRole("button").getAttribute("aria-pressed")).toBe("false");
});
