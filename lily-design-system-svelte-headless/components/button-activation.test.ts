import { fireEvent, render, screen } from "@testing-library/svelte";
import { userEvent } from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { expect, test, vi } from "vitest";
import Button from "./Button/Button.svelte";
import IconButton from "./IconButton/IconButton.svelte";
import FloatButton from "./FloatButton/FloatButton.svelte";
import CallToAction from "./CallToAction/CallToAction.svelte";
import ButtonInput from "./ButtonInput/ButtonInput.svelte";
import SubmitInput from "./SubmitInput/SubmitInput.svelte";
import ResetInput from "./ResetInput/ResetInput.svelte";
import ImageInput from "./ImageInput/ImageInput.svelte";
import ToggleButton from "./ToggleButton/ToggleButton.svelte";
import SwitchButton from "./SwitchButton/SwitchButton.svelte";

const children = createRawSnippet(() => ({ render: () => "<span>Save</span>" }));

test("a focusable disabled button blocks nested activation and leaves navigation keys available", async () => {
    const onclick = vi.fn();
    const onkeydowncapture = vi.fn();
    const { rerender } = render(Button, {
        props: { disabled: true, disabledFocusable: true, onclick, onkeydowncapture, children },
    });
    const button = screen.getByRole("button");
    button.focus();
    const child = screen.getByText("Save");
    const nested = vi.fn();
    child.addEventListener("click", nested);
    expect(await fireEvent.click(child)).toBe(false);
    expect(nested).not.toHaveBeenCalled();
    expect(onclick).not.toHaveBeenCalled();
    for (const key of ["Enter", " "]) {
        expect(await fireEvent.keyDown(button, { key })).toBe(false);
        expect(await fireEvent.keyUp(button, { key })).toBe(false);
    }
    expect(onkeydowncapture).not.toHaveBeenCalled();
    expect(await fireEvent.keyDown(button, { key: "Escape" })).toBe(true);
    expect(onkeydowncapture).toHaveBeenCalledTimes(1);
    await rerender({ disabled: false });
    await fireEvent.click(child);
    expect(nested).toHaveBeenCalledTimes(1);
    expect(onclick).toHaveBeenCalledTimes(1);
});

for (const [name, Subject] of [
    ["IconButton", IconButton],
    ["FloatButton", FloatButton],
    ["CallToAction", CallToAction],
] as const) {
    test(`${name} blocks nested clicks when aria-disabled and restores them when available`, async () => {
        const onclick = vi.fn();
        const { rerender } = render<typeof Subject>(Subject, {
            props: { label: "Save", children, onclick, "aria-disabled": true },
        });
        const child = screen.getByText("Save");
        const nested = vi.fn();
        child.addEventListener("click", nested);
        await fireEvent.click(child);
        expect(nested).not.toHaveBeenCalled();
        expect(onclick).not.toHaveBeenCalled();
        await rerender({ "aria-disabled": "false" });
        await fireEvent.click(child);
        expect(nested).toHaveBeenCalledTimes(1);
        expect(onclick).toHaveBeenCalledTimes(1);
    });
}

for (const [name, Subject] of [
    ["ButtonInput", ButtonInput],
    ["SubmitInput", SubmitInput],
    ["ResetInput", ResetInput],
    ["ImageInput", ImageInput],
] as const) {
    test(`${name} cancels the default action only while aria-disabled`, async () => {
        const onclick = vi.fn();
        const { container, rerender } = render<typeof Subject>(Subject, {
            props: {
                ...(Subject === ImageInput ? { src: "save.svg", alt: "Save" } : { value: "Save" }),
                onclick,
                "aria-disabled": "true",
            },
        });
        const field = container.querySelector("input")!;
        expect(await fireEvent.click(field)).toBe(false);
        expect(onclick).not.toHaveBeenCalled();
        await rerender({ "aria-disabled": false });
        expect(await fireEvent.click(field)).toBe(true);
        expect(onclick).toHaveBeenCalledTimes(1);
    });
}

for (const [name, Subject, role, attribute] of [
    ["ToggleButton", ToggleButton, "button", "aria-pressed"],
    ["SwitchButton", SwitchButton, "switch", "aria-checked"],
] as const) {
    test(`${name} uses a single cancellable click for a held Space key`, async () => {
        const user = userEvent.setup();
        const onclick = vi.fn();
        const { rerender } = render<typeof Subject>(Subject, { props: { label: "Mute", onclick } });
        const button = screen.getByRole(role);
        button.focus();
        await user.keyboard("[Space>3/]");
        expect(onclick).toHaveBeenCalledTimes(1);
        expect(button.getAttribute(attribute)).toBe("true");
        await rerender({ onclick: (event: MouseEvent) => event.preventDefault() });
        await user.click(button);
        await user.keyboard("{Enter}");
        expect(button.getAttribute(attribute)).toBe("true");
    });

    test(`${name} remains focusable when aria-disabled without changing its value`, async () => {
        const user = userEvent.setup();
        const onclick = vi.fn();
        const { rerender } = render<typeof Subject>(Subject, {
            props: { label: "Mute", onclick, "aria-disabled": true },
        });
        const button = screen.getByRole(role);
        await user.tab();
        expect(document.activeElement).toBe(button);
        await user.keyboard("{Enter} ");
        await user.click(button);
        expect(onclick).not.toHaveBeenCalled();
        expect(button.getAttribute(attribute)).toBe("false");
        await rerender({ "aria-disabled": "false" });
        await user.keyboard(" ");
        expect(onclick).toHaveBeenCalledTimes(1);
        expect(button.getAttribute(attribute)).toBe("true");
    });
}
