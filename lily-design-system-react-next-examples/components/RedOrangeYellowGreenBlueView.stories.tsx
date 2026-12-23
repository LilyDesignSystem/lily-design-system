import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import RedOrangeYellowGreenBlueView from "./RedOrangeYellowGreenBlueView";

const meta = {
    title: "Headless/RedOrangeYellowGreenBlueView",
    component: RedOrangeYellowGreenBlueView,
    tags: ["autodocs"],
    args: { label: "Priority", value: "High" },
    render: (args) => <RedOrangeYellowGreenBlueView {...args} />,
} satisfies Meta<typeof RedOrangeYellowGreenBlueView>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const value = canvas.getByText("High");
        await expect(value).toHaveTextContent("Priority High");
    },
};
