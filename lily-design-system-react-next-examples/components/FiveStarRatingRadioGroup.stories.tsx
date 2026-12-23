import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import FiveStarRatingRadioGroup from "./FiveStarRatingRadioGroup";
import FiveStarRatingRadioInput from "./FiveStarRatingRadioInput";
import Label from "./Label";

const options = [
    { value: "1", label: "1 star" },
    { value: "2", label: "2 stars" },
    { value: "3", label: "3 stars" },
    { value: "4", label: "4 stars" },
    { value: "5", label: "5 stars" },
];
const meta = {
    title: "Headless/FiveStarRatingRadioGroup",
    component: FiveStarRatingRadioGroup,
    tags: ["autodocs"],
    args: { children: null },
    render: (args) => (
        <form aria-label="Preferences">
            <FiveStarRatingRadioGroup {...args}>
                <legend>Rate the workshop</legend>
                {options.map(({ value, label }, index) => (
                    <Label key={value}>
                        <FiveStarRatingRadioInput
                            name="rating"
                            value={value}
                            checked={index === 0}
                        />{" "}
                        {label}
                    </Label>
                ))}
            </FiveStarRatingRadioGroup>
        </form>
    ),
} satisfies Meta<typeof FiveStarRatingRadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", { name: "Rate the workshop" });
        const first = canvas.getByRole("radio", { name: options[0].label });
        const next = canvas.getByRole("radio", { name: options[1].label });
        await expect(group).toContainElement(first);
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(next).toBeChecked();
        await expect(first).not.toBeChecked();
        const form = canvas.getByRole("form") as HTMLFormElement;
        await expect(new FormData(form).getAll("rating")).toEqual([options[1].value]);
    },
};
