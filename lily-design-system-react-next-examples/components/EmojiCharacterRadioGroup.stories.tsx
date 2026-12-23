import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import EmojiCharacterRadioGroup from "./EmojiCharacterRadioGroup";
import EmojiCharacterRadioInput from "./EmojiCharacterRadioInput";
import Label from "./Label";

const options = [
    { value: "👍", label: "Thumbs up" },
    { value: "❤️", label: "Heart" },
    { value: "🎉", label: "Celebration" },
];
const meta = {
    title: "Headless/EmojiCharacterRadioGroup",
    component: EmojiCharacterRadioGroup,
    tags: ["autodocs"],
    args: { children: null },
    render: (args) => (
        <form aria-label="Preferences">
            <EmojiCharacterRadioGroup {...args}>
                <legend>Reaction</legend>
                {options.map(({ value, label }, index) => (
                    <Label key={value}>
                        <EmojiCharacterRadioInput
                            name="reaction"
                            value={value}
                            checked={index === 0}
                        />{" "}
                        {label}
                    </Label>
                ))}
            </EmojiCharacterRadioGroup>
        </form>
    ),
} satisfies Meta<typeof EmojiCharacterRadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", { name: "Reaction" });
        const first = canvas.getByRole("radio", { name: options[0].label });
        const next = canvas.getByRole("radio", { name: options[1].label });
        await expect(group).toContainElement(first);
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(next).toBeChecked();
        await expect(first).not.toBeChecked();
        const form = canvas.getByRole("form") as HTMLFormElement;
        await expect(new FormData(form).getAll("reaction")).toEqual([options[1].value]);
    },
};
