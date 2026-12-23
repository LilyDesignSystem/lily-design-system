import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import RedAmberGreenView from "./RedAmberGreenView";

const meta = {
    title: "Headless/RedAmberGreenView",
    component: RedAmberGreenView,
    tags: ["autodocs"],
    args: { label: "Project", value: "On track" },
    render: (args) => <RedAmberGreenView {...args} />,
} satisfies Meta<typeof RedAmberGreenView>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const value = canvas.getByText("On track");
        await expect(value).toHaveTextContent("Project On track");
    },
};
