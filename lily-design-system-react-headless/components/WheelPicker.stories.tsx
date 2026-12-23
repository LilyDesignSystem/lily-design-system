import { useState } from "react";
import type { WheelPickerProps } from "./WheelPicker";
import { expect, waitFor, fireEvent } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import WheelPicker from "./WheelPicker";

function MonthPicker(props: WheelPickerProps) {
    const [value, setValue] = useState(props.value);
    return (
        <form aria-label="Preferences">
            <WheelPicker
                {...props}
                value={value}
                onChange={setValue}
            />
            <button type="reset">Reset</button>
        </form>
    );
}

const meta = {
    title: "Headless/WheelPicker",
    component: WheelPicker,
    tags: ["autodocs"],
    render: (args) => (
        <MonthPicker
            key={args.value}
            {...args}
        />
    ),
} satisfies Meta<typeof WheelPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "Month",
        name: "month",
        value: "2",
        options: [
            { value: "1", label: "January" },
            { value: "2", label: "February" },
            { value: "3", label: "March" },
        ],
    },
    play: async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form", { name: "Preferences" });
        if (!(form instanceof HTMLFormElement)) throw new Error("Missing preferences form");
        const list = canvas.getByRole("listbox", { name: "Month" });
        await userEvent.click(list);
        await fireEvent.keyDown(list, { key: "ArrowDown", isComposing: true });
        await expect(new FormData(form).get("month")).toBe("2");
        await userEvent.keyboard("{End}");
        await expect(new FormData(form).get("month")).toBe("3");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() =>
            expect(canvas.getByRole("option", { selected: true })).toHaveTextContent("February"),
        );
        await expect(new FormData(form).get("month")).toBe("2");
    },
};
