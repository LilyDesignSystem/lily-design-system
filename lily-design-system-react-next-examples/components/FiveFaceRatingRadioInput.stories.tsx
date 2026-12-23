import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import FiveFaceRatingRadioInput from "./FiveFaceRatingRadioInput";
import Label from "./Label";

const meta = {
    title: "Headless/FiveFaceRatingRadioInput",
    component: FiveFaceRatingRadioInput,
    tags: ["autodocs"],
    args: { name: "visit", value: "3" },
    render: (args) => (
        <form aria-label="How was your visit?">
            <Label>
                <FiveFaceRatingRadioInput {...args} /> Neutral
            </Label>
            <button type="reset">Reset</button>
        </form>
    ),
} satisfies Meta<typeof FiveFaceRatingRadioInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const option = canvas.getByRole("radio", { name: "Neutral" });
        const form = canvas.getByRole("form") as HTMLFormElement;
        await userEvent.click(option);
        await expect(new FormData(form).get("visit")).toBe("3");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(option).not.toBeChecked();
    },
};
