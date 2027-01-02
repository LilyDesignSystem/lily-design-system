import { fireEvent, render, screen } from "@testing-library/vue";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "../../components/PinInputDiv.vue";

describe("PinInputDiv", () => {
    test("renders a group element with aria-label", () => {
        render(Subject, { props: { label: "Enter PIN" } });

        const group = screen.getByRole("group");
        expect(group.getAttribute("aria-label")).toBe("Enter PIN");
    });

    test("renders 4 digit inputs by default", () => {
        render(Subject, { props: { label: "Enter PIN" } });

        const inputs = screen.getAllByRole("textbox");
        expect(inputs.length).toBe(4);
    });

    test("renders custom number of digit inputs", () => {
        render(Subject, { props: { label: "Enter Code", length: 6 } });

        const inputs = screen.getAllByRole("textbox");
        expect(inputs.length).toBe(6);
    });

    test("each input has numeric inputmode", () => {
        render(Subject, { props: { label: "Enter PIN" } });

        const inputs = screen.getAllByRole("textbox");
        for (const input of inputs) {
            expect(input.getAttribute("inputmode")).toBe("numeric");
        }
    });

    test("each input has maxlength of 1", () => {
        render(Subject, { props: { label: "Enter PIN" } });

        const inputs = screen.getAllByRole("textbox");
        for (const input of inputs) {
            expect((input as HTMLInputElement).maxLength).toBe(1);
        }
    });

    test("each input has an accessible digit label", () => {
        render(Subject, {
            props: {
                label: "Enter PIN",
                digitLabel: (n: number, of: number) => `Digit ${n} of ${of}`,
            },
        });

        expect(screen.getByLabelText("Digit 1 of 4")).toBeTruthy();
        expect(screen.getByLabelText("Digit 2 of 4")).toBeTruthy();
        expect(screen.getByLabelText("Digit 3 of 4")).toBeTruthy();
        expect(screen.getByLabelText("Digit 4 of 4")).toBeTruthy();
    });

    test("digit labels reflect custom length", () => {
        render(Subject, {
            props: {
                label: "Enter Code",
                length: 6,
                digitLabel: (n: number, of: number) => `Digit ${n} of ${of}`,
            },
        });

        expect(screen.getByLabelText("Digit 1 of 6")).toBeTruthy();
        expect(screen.getByLabelText("Digit 6 of 6")).toBeTruthy();
    });

    test("all inputs are disabled when disabled prop is true", () => {
        render(Subject, { props: { label: "Enter PIN", disabled: true } });

        const inputs = screen.getAllByRole("textbox");
        for (const input of inputs) {
            expect((input as HTMLInputElement).disabled).toBe(true);
        }
    });

    test("all inputs are enabled by default", () => {
        render(Subject, { props: { label: "Enter PIN" } });

        const inputs = screen.getAllByRole("textbox");
        for (const input of inputs) {
            expect((input as HTMLInputElement).disabled).toBe(false);
        }
    });

    test("passes through additional HTML attributes to the group", () => {
        render(Subject, {
            props: { label: "Enter PIN", "data-testid": "pin-group" },
        });

        const group = screen.getByTestId("pin-group");
        expect(group).toBeTruthy();
    });

    test("passes through id attribute to the group", () => {
        render(Subject, { props: { label: "Enter PIN", id: "my-pin" } });

        const group = screen.getByRole("group");
        expect(group.getAttribute("id")).toBe("my-pin");
    });
});

/** Render inside a real <form>, so form.reset() reaches the component. */
function inForm(props: Record<string, unknown>) {
    const form = document.createElement("form");
    document.body.appendChild(form);
    const result = render(Subject, { props, container: form });
    return { form, emitted: result.emitted };
}

const afterReset = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("initial value and form reset", () => {
    test("resizing accepts autofill in new boxes and discards removed digits", async () => {
        const { rerender, emitted } = render(Subject, {
            props: { label: "PIN", length: 2, modelValue: "1" },
        });
        const boxes = () => screen.getAllByRole("textbox") as HTMLInputElement[];
        await rerender({ length: 4 });
        await fireEvent.input(boxes()[2], { target: { value: "78" } });
        expect(emitted()["update:modelValue"]?.at(-1)).toEqual(["178"]);
        await rerender({ length: 3 });
        expect(emitted()["update:modelValue"]?.at(-1)).toEqual(["17"]);
        await rerender({ length: 4 });
        expect(boxes().map((b) => b.value)).toEqual(["1", "", "7", ""]);
    });

    test("the initial value fills the digit inputs instead of being cleared on mount", () => {
        const { form, emitted } = inForm({ label: "PIN", length: 4, modelValue: "12" });
        expect(
            [...form.querySelectorAll<HTMLInputElement>("input")].map((input) => input.value),
        ).toEqual(["1", "2", "", ""]);
        expect(emitted()["update:modelValue"]?.at(-1) ?? ["12"]).toEqual(["12"]);
    });

    test("a form reset restores the initial digits and emits them", async () => {
        const { form, emitted } = inForm({ label: "PIN", length: 2, modelValue: "1" });
        const inputs = form.querySelectorAll<HTMLInputElement>("input");
        inputs[1].value = "7";
        await fireEvent.input(inputs[1]);
        expect(emitted()["update:modelValue"]?.at(-1)).toEqual(["17"]);
        form.reset();
        await afterReset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect([...inputs].map((input) => input.value)).toEqual(["1", ""]);
        expect(emitted()["update:modelValue"]?.at(-1)).toEqual(["1"]);
    });
});

describe("no English default", () => {
    test("without digitLabel each input is named by the group's own label", () => {
        render(Subject, { props: { label: "Código", length: 2 } });
        expect(
            screen.getAllByLabelText("Código").filter((el) => el.tagName === "INPUT"),
        ).toHaveLength(2);
        expect(screen.queryByLabelText(/Digit/)).toBeNull();
    });

    test("ArrowRight and ArrowLeft move focus between the digit inputs", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "PIN" } });
        const inputs = screen.getAllByRole("textbox") as HTMLInputElement[];
        inputs[1].focus();
        await user.keyboard("{ArrowRight}");
        expect(document.activeElement).toBe(inputs[2]);
        await user.keyboard("{ArrowLeft}{ArrowLeft}");
        expect(document.activeElement).toBe(inputs[0]);
    });

    test("Backspace in an empty input moves to the previous one and clears it", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "PIN" } });
        const inputs = screen.getAllByRole("textbox") as HTMLInputElement[];
        inputs[0].focus();
        await user.keyboard("1");
        expect(document.activeElement).toBe(inputs[1]);
        await user.keyboard("{Backspace}");
        expect(document.activeElement).toBe(inputs[0]);
        expect(inputs[0].value).toBe("");
    });
});

describe("PinInputDiv in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
    test("swaps the left and right arrows", async () => {
        render(Subject, { props: { label: "PIN" } });
        const inputs = [...document.querySelectorAll<HTMLInputElement>(".pin-input-div input")];
        for (const input of inputs) input.style.direction = "rtl";
        inputs[0].focus();
        await fireEvent.keyDown(inputs[0], { key: "ArrowLeft" });
        expect(document.activeElement).toBe(inputs[1]);
        await fireEvent.keyDown(inputs[1], { key: "ArrowRight" });
        expect(document.activeElement).toBe(inputs[0]);
    });
});

test.each(["reset", "cancel", "backspace", "composition", "autofill"])(
    "digit boxes keep their positions across %s",
    async (mode) => {
        const { form, emitted } = inForm({ label: "Code", modelValue: "123" });
        const read = () => (emitted()["update:modelValue"] as string[][]).at(-1)?.[0];
        try {
            const boxes = Array.from(form.querySelectorAll<HTMLInputElement>("input"));

            const edit = async (i: number, value: string) => {
                await fireEvent.input(boxes[i], { target: { value } });
            };
            await edit(0, "9");
            await edit(3, "8");
            expect(read()).toBe("9238");
            const last = boxes[3];
            last.focus();
            if (mode === "composition") {
                for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
                    const event = new KeyboardEvent("keydown", {
                        key: "Backspace",
                        bubbles: true,
                        cancelable: true,
                        ...init,
                    });
                    last.dispatchEvent(event);
                    expect(event.defaultPrevented).toBe(false);
                }
                last.dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: "ArrowLeft",
                        shiftKey: true,
                        bubbles: true,
                    }),
                );

                expect(document.activeElement).toBe(last);
                expect(boxes.map((box) => box.value)).toEqual(["9", "2", "3", "8"]);
                return;
            }
            if (mode === "cancel")
                form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            if (mode === "autofill") {
                // A cancelled second reset must not hide the completed one.
                form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
                form.reset();
                await edit(1, "6540");
                expect(read()).toBe("1654");
                await afterReset();

                expect(boxes.map((box) => box.value)).toEqual(["1", "6", "5", "4"]);
                expect(document.activeElement).toBe(last);
                return;
            }
            if (mode === "backspace") {
                const event = new KeyboardEvent("keydown", {
                    key: "Backspace",
                    cancelable: true,
                    bubbles: true,
                });
                last.dispatchEvent(event);

                expect(event.defaultPrevented).toBe(true);
                expect(document.activeElement).toBe(boxes[2]);
            } else {
                await edit(1, "7");
                expect(read()).toBe(mode === "cancel" ? "9738" : "173");
            }
            await afterReset();
            const expected =
                mode === "cancel"
                    ? ["9", "7", "3", "8"]
                    : mode === "backspace"
                      ? ["1", "2", "", ""]
                      : ["1", "7", "3", ""];
            expect(boxes.map((box) => box.value)).toEqual(expected);
            expect(read()).toBe(expected.join(""));
        } finally {
            form.remove();
        }
    },
);

test("a value set by the page fills the boxes, and what is typed after it keeps its place", async () => {
    const view = render(Subject, { props: { label: "PIN", modelValue: "12" } });
    const boxes = screen.getAllByRole<HTMLInputElement>("textbox");
    const shown = () => boxes.map((box) => box.value);
    await view.rerender({ modelValue: "9876" });
    expect(shown()).toEqual(["9", "8", "7", "6"]);
    await view.rerender({ modelValue: "" });
    expect(shown()).toEqual(["", "", "", ""]);
    // A gap survives the page echoing the joined digits back.
    await fireEvent.input(boxes[2], { target: { value: "5" } });
    await view.rerender({ modelValue: "5" });
    expect(shown()).toEqual(["", "", "5", ""]);
});
