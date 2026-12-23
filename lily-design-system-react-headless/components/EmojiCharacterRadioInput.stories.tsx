import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import EmojiCharacterRadioInput from "./EmojiCharacterRadioInput";
import Label from "./Label";

const meta = {
    title: "Headless/EmojiCharacterRadioInput",
    component: EmojiCharacterRadioInput,
    tags: ["autodocs"],
    args: { name: "reaction", value: "❤️" },
    render: (args) => (
        <form aria-label="Reaction">
            <Label>
                <EmojiCharacterRadioInput {...args} /> Heart
            </Label>
            <button type="reset">Reset</button>
        </form>
    ),
} satisfies Meta<typeof EmojiCharacterRadioInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const option = canvas.getByRole("radio", { name: "Heart" });
        const form = canvas.getByRole("form") as HTMLFormElement;
        await userEvent.click(option);
        await expect(new FormData(form).get("reaction")).toBe("❤️");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(option).not.toBeChecked();
    },
};
