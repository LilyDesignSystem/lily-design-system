import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import SelectWithExtras from "./SelectWithExtras";

const meta = {
    title: "Headless/SelectWithExtras",
    component: SelectWithExtras,
    tags: ["autodocs"],
    args: {
        label: "Unit",
        name: "unit",
        defaultValue: "cm",
        before: "Length",
        after: "Metric",
        onChange: fn(),
        children: (
            <>
                <option value="cm">Centimetres</option>
                <option value="m">Metres</option>
            </>
        ),
    },
    render: (args) => (
        <form aria-label="Measurement">
            <SelectWithExtras {...args} />
            <button type="reset">Reset</button>
        </form>
    ),
} satisfies Meta<typeof SelectWithExtras>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas, userEvent }) => {
        const input = canvas.getByRole("combobox", { name: "Unit" });
        const form = canvas.getByRole("form", { name: "Measurement" });
        if (!(form instanceof HTMLFormElement)) throw new Error("Missing measurement form");
        await userEvent.selectOptions(input, "m");
        await expect(new FormData(form).get("unit")).toBe("m");
        await expect(args.onChange).toHaveBeenCalledWith("m");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(input).toHaveValue("cm");
    },
};

export const WithGuidance: Story = {
    args: { label: undefined, "aria-label": "Unit", "aria-describedby": "SelectWithExtras-hint" },
    render: (args) => (
        <>
            <p id="SelectWithExtras-hint">Choose the unit for length.</p>
            <SelectWithExtras {...args} />
        </>
    ),
    play: async ({ canvas }) => {
        const field = canvas.getByLabelText("Unit", {
            selector: "input, textarea, select, [role=combobox]",
        });
        await expect(field).toHaveAccessibleDescription("Choose the unit for length.");
    },
};
