import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import RedAmberGreenRadioGroup from "./RedAmberGreenRadioGroup";
import RedAmberGreenRadioInput from "./RedAmberGreenRadioInput";
import Label from "./Label";

const options = [
    { value: "red", label: "Blocked" },
    { value: "amber", label: "At risk" },
    { value: "green", label: "On track" },
];
const meta = {
    title: "Headless/RedAmberGreenRadioGroup",
    component: RedAmberGreenRadioGroup,
    tags: ["autodocs"],
    args: { children: null },
    render: (args) => (
        <form aria-label="Preferences">
            <RedAmberGreenRadioGroup {...args}>
                <legend>Project status</legend>
                {options.map(({ value, label }, index) => (
                    <Label key={value}>
                        <RedAmberGreenRadioInput
                            name="status"
                            value={value}
                            checked={index === 0}
                        />{" "}
                        {label}
                    </Label>
                ))}
            </RedAmberGreenRadioGroup>
        </form>
    ),
} satisfies Meta<typeof RedAmberGreenRadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", { name: "Project status" });
        const first = canvas.getByRole("radio", { name: options[0].label });
        const next = canvas.getByRole("radio", { name: options[1].label });
        await expect(group).toContainElement(first);
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(next).toBeChecked();
        await expect(first).not.toBeChecked();
        const form = canvas.getByRole("form") as HTMLFormElement;
        await expect(new FormData(form).getAll("status")).toEqual([options[1].value]);
    },
};
