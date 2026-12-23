import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import ColorRadioInput from "./ColorRadioInput";
import Label from "./Label";

const meta = {
    title: "Headless/ColorRadioInput",
    component: ColorRadioInput,
    tags: ["autodocs"],
    args: { name: "cover", color: "#007f3b" },
    render: (args) => (
        <form aria-label="Cover colour">
            <Label>
                <ColorRadioInput {...args} /> Green
            </Label>
            <button type="reset">Reset</button>
        </form>
    ),
} satisfies Meta<typeof ColorRadioInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const option = canvas.getByRole("radio", { name: "Green" });
        const form = canvas.getByRole("form") as HTMLFormElement;
        await userEvent.click(option);
        await expect(new FormData(form).get("cover")).toBe("#007f3b");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(option).not.toBeChecked();
    },
};
