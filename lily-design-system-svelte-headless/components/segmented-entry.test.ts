import { render, fireEvent } from "@testing-library/svelte";
import { expect, test, vi } from "vitest";
import TagInputDiv from "./TagInputDiv/TagInputDiv.svelte";
import InputWithMask from "./InputWithMask/InputWithMask.svelte";
import OneTimePasswordInput from "./OneTimePasswordInput/OneTimePasswordInput.svelte";
import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv/PasswordInputOrTextInputDiv.svelte";
import PinInputDiv from "./PinInputDiv/PinInputDiv.svelte";
const passwordProps = { label: "Password", toggleLabel: "Show password" };
const nextTask = () => new Promise<void>((done) => setTimeout(done, 0));
test("revealed passwords stay hidden after the toggle is removed and reintroduced", async () => {
    const { getByRole, container, rerender } = render(PasswordInputOrTextInputDiv, {
        props: passwordProps,
    });
    const field = container.querySelector("input")!;
    await fireEvent.click(getByRole("button"));
    expect(field.type).toBe("text");
    await rerender({ showToggle: false });
    expect(field.type).toBe("password");
    await rerender({ showToggle: true });
    expect(getByRole("button").getAttribute("aria-pressed")).toBe("false");
});
test("a cancelled reset keeps the reveal state and an accepted reset conceals the password", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    try {
        const { getByRole } = render(PasswordInputOrTextInputDiv, {
            target: form,
            props: passwordProps,
        });
        const field = form.querySelector("input")!;
        await fireEvent.click(getByRole("button"));
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        await nextTask();
        expect(field.type).toBe("text");
        form.reset();
        await nextTask();
        expect(field.type).toBe("password");
        expect(getByRole("button").getAttribute("aria-pressed")).toBe("false");
    } finally {
        form.remove();
    }
});

test("an alphanumeric one-time code updates the keyboard hint and keeps autocomplete", async () => {
    const { getByRole, rerender } = render(OneTimePasswordInput, {
        props: { label: "Code", length: 6 },
    });
    const field = getByRole("textbox");
    expect(field.getAttribute("inputmode")).toBe("numeric");
    await rerender({ inputMode: "text", pattern: "[A-Za-z0-9]*" });
    expect(field.getAttribute("inputmode")).toBe("text");
    expect(field.getAttribute("autocomplete")).toBe("one-time-code");
});

test("resizing a PIN keeps a digit entered out of order in its original box", async () => {
    const { container, rerender } = render(PinInputDiv, { props: { label: "PIN" } });
    const fields = () => Array.from(container.querySelectorAll("input"), (el) => el.value);
    await fireEvent.input(container.querySelectorAll("input")[2], { target: { value: "7" } });
    await rerender({ length: 5 });
    expect(fields()).toEqual(["", "", "7", "", ""]);
    await rerender({ value: "031", length: 3 });
    expect(fields()).toEqual(["0", "3", "1"]);
});
test("a multi-digit paste replaces a run of PIN boxes and focuses the next box", async () => {
    const { container } = render(PinInputDiv, { props: { label: "PIN", value: "1234" } });
    const fields = container.querySelectorAll("input");
    await fireEvent.paste(fields[1], { clipboardData: { getData: () => " 09 " } });
    expect(Array.from(fields, (el) => el.value)).toEqual(["1", "0", "9", "4"]);
    expect(document.activeElement).toBe(fields[3]);
    await fireEvent.paste(fields[1], { clipboardData: { getData: () => "1a" } });
    expect(Array.from(fields, (el) => el.value)).toEqual(["1", "0", "9", "4"]);
});
test("a PIN rejects Backspace during composition", async () => {
    const { container } = render(PinInputDiv, { props: { label: "PIN", value: "1234" } });
    const field = container.querySelector("input")!;
    expect(await fireEvent.keyDown(field, { key: "Backspace", keyCode: 229 })).toBe(true);
    expect(field.value).toBe("1");
});
test("a blank digit name falls back to the group label", () => {
    const { getAllByRole } = render(PinInputDiv, {
        props: { label: "Code", digitLabel: () => "  " },
    });
    expect(getAllByRole("textbox", { name: "Code" })).toHaveLength(4);
});

test("a masked value resets to its original text inside a shadow root", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    try {
        const form = host
            .attachShadow({ mode: "open" })
            .appendChild(document.createElement("form"));
        render(InputWithMask, {
            target: form,
            props: { label: "Reference", mask: "###", value: "042" },
        });
        const field = form.querySelector("input")!;
        await fireEvent.input(field, { target: { value: "567" } });
        form.reset();
        await nextTask();
        expect(field.value).toBe("042");
    } finally {
        host.remove();
    }
});

test("a read-only tag cannot be submitted or consumed by Enter", async () => {
    const onadd = vi.fn();
    const { getByRole } = render(TagInputDiv, {
        props: { label: "Tags", inputAttributes: { readonly: true }, value: "Red", onadd },
    });
    const input = getByRole("textbox") as HTMLInputElement;
    expect(await fireEvent.keyDown(input, { key: "Enter" })).toBe(true);
    expect(onadd).not.toHaveBeenCalled();
    expect(input.value).toBe("Red");
});
test("tag input preserves its own class and disabled state alongside caller attributes", () => {
    const { getByRole } = render(TagInputDiv, {
        props: {
            label: "Tags",
            disabled: true,
            inputAttributes: { disabled: false, class: "small" },
        },
    });
    const input = getByRole("textbox") as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(input.classList.contains("tag-input-div-field")).toBe(true);
    expect(input.classList.contains("small")).toBe(true);
});
test("IME confirmation Enter with key code 229 leaves the tag draft alone", async () => {
    const onadd = vi.fn();
    const { getByRole } = render(TagInputDiv, { props: { label: "Tags", value: "Red", onadd } });
    const input = getByRole("textbox") as HTMLInputElement;
    expect(await fireEvent.keyDown(input, { key: "Enter", keyCode: 229 })).toBe(true);
    expect(onadd).not.toHaveBeenCalled();
    expect(input.value).toBe("Red");
});
test("a native reset restores the initial tag draft without adding a tag", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    try {
        const onadd = vi.fn();
        render(TagInputDiv, { target: form, props: { label: "Tags", value: "Red", onadd } });
        const input = form.querySelector("input")!;
        await fireEvent.input(input, { target: { value: "Blue" } });
        form.reset();
        await nextTask();
        expect(input.value).toBe("Red");
        expect(onadd).not.toHaveBeenCalled();
    } finally {
        form.remove();
    }
});

test("Enter after an isolated form reset offers the restored tag draft", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    try {
        const scope = host.attachShadow({ mode: "open" });
        const form = scope.appendChild(document.createElement("form"));
        form.id = "tags";
        const wrapper = scope.appendChild(document.createElement("div"));
        const onadd = vi.fn();
        render(TagInputDiv, {
            target: wrapper,
            props: { label: "Topic", value: "Travel", onadd, inputAttributes: { form: "tags" } },
        });
        const input = wrapper.querySelector("input")!;
        await fireEvent.input(input, { target: { value: "History" } });
        form.reset();
        await nextTask();
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onadd).toHaveBeenCalledExactlyOnceWith("Travel");
    } finally {
        host.remove();
    }
});

test("a forwarded numeric type cannot strip leading zeros from a one-time code", () => {
    const { getByRole } = render(OneTimePasswordInput, {
        props: { label: "Code", type: "number", length: 4, value: "0123" },
    });
    const field = getByRole("textbox") as HTMLInputElement;
    expect(field.type).toBe("text");
    expect(field.value).toBe("0123");
});
