import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import NetPromoterScoreRadioInput from "./NetPromoterScoreRadioInput";
import Label from "./Label";

const meta = {
    title: "Headless/NetPromoterScoreRadioInput",
    component: NetPromoterScoreRadioInput,
    tags: ["autodocs"],
    args: { name: "score", value: "5" },
    render: (args) => (
        <form aria-label="How likely are you to recommend us?">
            <Label>
                <NetPromoterScoreRadioInput {...args} /> 5
            </Label>
            <button type="reset">Reset</button>
        </form>
    ),
} satisfies Meta<typeof NetPromoterScoreRadioInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const option = canvas.getByRole("radio", { name: "5" });
        const form = canvas.getByRole("form") as HTMLFormElement;
        await userEvent.click(option);
        await expect(new FormData(form).get("score")).toBe("5");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(option).not.toBeChecked();
    },
};
