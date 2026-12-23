import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import TileMap from "./TileMap";

const meta = {
    title: "Headless/TileMap",
    component: TileMap,
    tags: ["autodocs"],
    args: {
        label: "Libraries by region",
        children: (
            <>
                <button
                    type="button"
                    data-tile
                >
                    North, 12
                </button>
                <button
                    type="button"
                    data-tile
                    disabled
                >
                    Central, unavailable
                </button>
                <button
                    type="button"
                    data-tile
                >
                    South, 7
                </button>
            </>
        ),
    },
    render: (args) => <TileMap {...args} />,
} satisfies Meta<typeof TileMap>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const north = canvas.getByRole("button", { name: "North, 12" });
        north.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("button", { name: "South, 7" })).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}");
        await expect(north).toHaveFocus();
    },
};
