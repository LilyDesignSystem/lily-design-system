import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { WheelPicker } from "./WheelPicker";

const meta: Meta<WheelPicker> = {
    title: "Headless/WheelPicker",
    component: WheelPicker,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<WheelPicker>;

export const Default: Story = {
    args: {
        label: "Month",
        value: "2",
        options: [
            { value: "1", label: "January" },
            { value: "2", label: "February" },
            { value: "3", label: "March" },
        ],
    },

    render: (args) => ({
        props: args,
        template: `
            <form aria-label="Preferences">
                <lily-wheel-picker [label]="label" name="month" [options]="options" [value]="value"></lily-wheel-picker>
                <button type="reset">Reset</button>
            </form>`,
    }),
    play: async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form", { name: "Preferences" }) as HTMLFormElement;
        const list = canvas.getByRole("listbox", { name: "Month" });
        await userEvent.click(list);
        await userEvent.keyboard("{End}");
        await expect(new FormData(form).get("month")).toBe("3");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() =>
            expect(canvas.getByRole("option", { selected: true })).toHaveTextContent("February"),
        );
        await expect(new FormData(form).get("month")).toBe("2");
    },
};
