import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Icon from "./Icon";

const meta = {
    title: "Headless/Icon",
    component: Icon,
    tags: ["autodocs"],
    args: { label: "Saved", children: "✓" },
    render: (args) => <Icon {...args} />,
} satisfies Meta<typeof Icon>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("img", { name: "Saved" })).toHaveTextContent("✓");
    },
};

export const Decorative: Story = {
    args: { decorative: true },
    render: (args) => (
        <span>
            <Icon {...args} /> Saved
        </span>
    ),
    play: async ({ canvas }) => {
        await expect(canvas.queryByRole("img")).toBeNull();
        await expect(canvas.getByText("✓")).toHaveAttribute("aria-hidden", "true");
    },
};
