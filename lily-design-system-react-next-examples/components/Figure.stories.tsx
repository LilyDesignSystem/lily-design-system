import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Figure from "./Figure";

const meta = {
    title: "Headless/Figure",
    component: Figure,
    tags: ["autodocs"],
    args: { label: "Quarterly sales rose from 12 to 18 units", children: <span>12 → 18</span> },
    render: (args) => <Figure {...args} />,
} satisfies Meta<typeof Figure>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await expect(
            canvas.getByRole("img", { name: "Quarterly sales rose from 12 to 18 units" }),
        ).toHaveTextContent("12 → 18");
    },
};
