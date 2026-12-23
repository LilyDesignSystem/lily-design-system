import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import ColorRadioGroup from "./ColorRadioGroup";
import ColorRadioInput from "./ColorRadioInput";
import Label from "./Label";

const options = [
    { value: "#005eb8", label: "Blue" },
    { value: "#007f3b", label: "Green" },
    { value: "#702082", label: "Purple" },
];
const meta = {
    title: "Headless/ColorRadioGroup",
    component: ColorRadioGroup,
    tags: ["autodocs"],
    args: { children: null },
    render: (args) => (
        <form aria-label="Preferences">
            <ColorRadioGroup {...args}>
                <legend>Cover colour</legend>
                {options.map(({ value, label }, index) => (
                    <Label key={value}>
                        <ColorRadioInput
                            name="cover"
                            color={value}
                            checked={index === 0}
                        />{" "}
                        {label}
                    </Label>
                ))}
            </ColorRadioGroup>
        </form>
    ),
} satisfies Meta<typeof ColorRadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", { name: "Cover colour" });
        const first = canvas.getByRole("radio", { name: options[0].label });
        const next = canvas.getByRole("radio", { name: options[1].label });
        await expect(group).toContainElement(first);
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(next).toBeChecked();
        await expect(first).not.toBeChecked();
        const form = canvas.getByRole("form") as HTMLFormElement;
        await expect(new FormData(form).getAll("cover")).toEqual([options[1].value]);
    },
};
