import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import RedAmberGreenRadioInput from "./RedAmberGreenRadioInput";
import Label from "./Label";

const meta = {
    title: "Headless/RedAmberGreenRadioInput",
    component: RedAmberGreenRadioInput,
    tags: ["autodocs"],
    args: { name: "status", value: "amber" },
    render: (args) => (
        <form aria-label="Project status">
            <Label>
                <RedAmberGreenRadioInput {...args} /> At risk
            </Label>
            <button type="reset">Reset</button>
        </form>
    ),
} satisfies Meta<typeof RedAmberGreenRadioInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const option = canvas.getByRole("radio", { name: "At risk" });
        const form = canvas.getByRole("form") as HTMLFormElement;
        await userEvent.click(option);
        await expect(new FormData(form).get("status")).toBe("amber");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(option).not.toBeChecked();
    },
};
