import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import FiveFaceRatingRadioGroup from "./FiveFaceRatingRadioGroup";
import FiveFaceRatingRadioInput from "./FiveFaceRatingRadioInput";
import Label from "./Label";

const options = [
    { value: "1", label: "Very unhappy" },
    { value: "2", label: "Unhappy" },
    { value: "3", label: "Neutral" },
    { value: "4", label: "Happy" },
    { value: "5", label: "Very happy" },
];
const meta = {
    title: "Headless/FiveFaceRatingRadioGroup",
    component: FiveFaceRatingRadioGroup,
    tags: ["autodocs"],
    args: { children: null },
    render: (args) => (
        <form aria-label="Preferences">
            <FiveFaceRatingRadioGroup {...args}>
                <legend>How was your visit?</legend>
                {options.map(({ value, label }, index) => (
                    <Label key={value}>
                        <FiveFaceRatingRadioInput
                            name="visit"
                            value={value}
                            checked={index === 0}
                        />{" "}
                        {label}
                    </Label>
                ))}
            </FiveFaceRatingRadioGroup>
        </form>
    ),
} satisfies Meta<typeof FiveFaceRatingRadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", { name: "How was your visit?" });
        const first = canvas.getByRole("radio", { name: options[0].label });
        const next = canvas.getByRole("radio", { name: options[1].label });
        await expect(group).toContainElement(first);
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(next).toBeChecked();
        await expect(first).not.toBeChecked();
        const form = canvas.getByRole("form") as HTMLFormElement;
        await expect(new FormData(form).getAll("visit")).toEqual([options[1].value]);
    },
};
