import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import RedOrangeYellowGreenBlueRadioInput from "./RedOrangeYellowGreenBlueRadioInput";
import Label from "./Label";

const meta = {
    title: "Headless/RedOrangeYellowGreenBlueRadioInput",
    component: RedOrangeYellowGreenBlueRadioInput,
    tags: ["autodocs"],
    args: { name: "priority", value: "yellow" },
    render: (args) => (
        <form aria-label="Issue priority">
            <Label>
                <RedOrangeYellowGreenBlueRadioInput {...args} /> Medium
            </Label>
            <button type="reset">Reset</button>
        </form>
    ),
} satisfies Meta<typeof RedOrangeYellowGreenBlueRadioInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const option = canvas.getByRole("radio", { name: "Medium" });
        const form = canvas.getByRole("form") as HTMLFormElement;
        await userEvent.click(option);
        await expect(new FormData(form).get("priority")).toBe("yellow");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(option).not.toBeChecked();
    },
};
