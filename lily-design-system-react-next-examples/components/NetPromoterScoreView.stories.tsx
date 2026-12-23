import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import NetPromoterScoreView from "./NetPromoterScoreView";

const meta = {
    title: "Headless/NetPromoterScoreView",
    component: NetPromoterScoreView,
    tags: ["autodocs"],
    args: { label: "Recommendation score", value: "9" },
    render: (args) => <NetPromoterScoreView {...args} />,
} satisfies Meta<typeof NetPromoterScoreView>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const value = canvas.getByText("9");
        await expect(value).toHaveTextContent("Recommendation score 9");
    },
};
