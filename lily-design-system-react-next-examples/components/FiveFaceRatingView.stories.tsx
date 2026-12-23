import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import FiveFaceRatingView from "./FiveFaceRatingView";

const meta = {
    title: "Headless/FiveFaceRatingView",
    component: FiveFaceRatingView,
    tags: ["autodocs"],
    args: {
        label: "Very satisfied",
        value: 5,
        labels: ["Very dissatisfied", "Dissatisfied", "Neutral", "Satisfied", "Very satisfied"],
    },
    render: (args) => <FiveFaceRatingView {...args} />,
} satisfies Meta<typeof FiveFaceRatingView>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("img", { name: "Very satisfied" })).toHaveAttribute(
            "data-value",
            "5",
        );
    },
};
