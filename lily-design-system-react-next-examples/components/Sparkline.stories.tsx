import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Sparkline from "./Sparkline";

const meta = {
    title: "Headless/Sparkline",
    component: Sparkline,
    tags: ["autodocs"],
    args: {
        label: "Orders rose from 8 to 12",
        pointCount: 4,
        minimumPoints: 3,
        insufficientLabel: "Waiting for more readings",
        children: (
            <svg
                width="100"
                height="28"
                aria-hidden="true"
                viewBox="0 0 100 28"
            >
                <polyline
                    points="2,24 34,14 66,19 98,4"
                    fill="none"
                    stroke="currentColor"
                />
            </svg>
        ),
    },
    render: (args) => <Sparkline {...args} />,
} satisfies Meta<typeof Sparkline>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await expect(
            canvas.getByRole("img", { name: "Orders rose from 8 to 12" }),
        ).toBeInTheDocument();
    },
};

export const WaitingForReadings: Story = {
    args: { pointCount: 2 },
    play: async ({ canvas }) => {
        await expect(canvas.queryByRole("img")).toBeNull();
        await expect(canvas.getByText("Waiting for more readings")).toBeVisible();
    },
};
