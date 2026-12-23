import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import FiveStarRatingRadioInput from "./FiveStarRatingRadioInput";
import Label from "./Label";

const meta = {
    title: "Headless/FiveStarRatingRadioInput",
    component: FiveStarRatingRadioInput,
    tags: ["autodocs"],
    args: { name: "rating", value: "3" },
    render: (args) => (
        <form aria-label="Rate the workshop">
            <Label>
                <FiveStarRatingRadioInput {...args} /> 3 stars
            </Label>
            <button type="reset">Reset</button>
        </form>
    ),
} satisfies Meta<typeof FiveStarRatingRadioInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const option = canvas.getByRole("radio", { name: "3 stars" });
        const form = canvas.getByRole("form") as HTMLFormElement;
        await userEvent.click(option);
        await expect(new FormData(form).get("rating")).toBe("3");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(option).not.toBeChecked();
    },
};
