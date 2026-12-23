import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import RedOrangeYellowGreenBlueRadioGroup from "./RedOrangeYellowGreenBlueRadioGroup";
import RedOrangeYellowGreenBlueRadioInput from "./RedOrangeYellowGreenBlueRadioInput";
import Label from "./Label";

const options = [
    { value: "red", label: "Critical" },
    { value: "orange", label: "High" },
    { value: "yellow", label: "Medium" },
    { value: "green", label: "Low" },
    { value: "blue", label: "Informational" },
];
const meta = {
    title: "Headless/RedOrangeYellowGreenBlueRadioGroup",
    component: RedOrangeYellowGreenBlueRadioGroup,
    tags: ["autodocs"],
    args: { children: null },
    render: (args) => (
        <form aria-label="Preferences">
            <RedOrangeYellowGreenBlueRadioGroup {...args}>
                <legend>Issue priority</legend>
                {options.map(({ value, label }, index) => (
                    <Label key={value}>
                        <RedOrangeYellowGreenBlueRadioInput
                            name="priority"
                            value={value}
                            checked={index === 0}
                        />{" "}
                        {label}
                    </Label>
                ))}
            </RedOrangeYellowGreenBlueRadioGroup>
        </form>
    ),
} satisfies Meta<typeof RedOrangeYellowGreenBlueRadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", { name: "Issue priority" });
        const first = canvas.getByRole("radio", { name: options[0].label });
        const next = canvas.getByRole("radio", { name: options[1].label });
        await expect(group).toContainElement(first);
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(next).toBeChecked();
        await expect(first).not.toBeChecked();
        const form = canvas.getByRole("form") as HTMLFormElement;
        await expect(new FormData(form).getAll("priority")).toEqual([options[1].value]);
    },
};
