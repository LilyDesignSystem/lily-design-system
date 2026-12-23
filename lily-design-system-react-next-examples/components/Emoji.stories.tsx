import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Emoji from "./Emoji";

const meta = {
    title: "Headless/Emoji",
    component: Emoji,
    tags: ["autodocs"],
    args: { label: "Sunrise", emoji: "🌅" },
    render: (args) => <Emoji {...args} />,
} satisfies Meta<typeof Emoji>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("img", { name: "Sunrise" })).toHaveTextContent("🌅");
    },
};
