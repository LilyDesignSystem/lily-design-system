import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Avatar from "./Avatar";

const meta = {
    title: "Headless/Avatar",
    component: Avatar,
    tags: ["autodocs"],
    args: { alt: "Alex Lee", children: "AL" },
    render: (args) => <Avatar {...args} />,
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("img", { name: "Alex Lee" })).toHaveTextContent("AL");
    },
};
