import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Option from "./Option";
import Select from "./Select";

const meta = {
    title: "Headless/Option",
    component: Option,
    tags: ["autodocs"],
    args: { value: "train", children: "Train" },
    render: (args) => (
        <Select
            label="Travel"
            defaultValue="bus"
        >
            <Option value="bus">Bus</Option>
            <Option {...args} />
        </Select>
    ),
} satisfies Meta<typeof Option>;
export default meta;
type Story = StoryObj<typeof Option>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const travel = canvas.getByRole("combobox", { name: "Travel" });
        await expect(travel).toHaveValue("bus");
        await userEvent.selectOptions(travel, "train");
        await expect(
            canvas.getByRole("option", { name: "Train", selected: true }),
        ).toBeInTheDocument();
    },
};
export const Disabled: Story = {
    args: { disabled: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("option", { name: "Train" })).toBeDisabled();
    },
};
