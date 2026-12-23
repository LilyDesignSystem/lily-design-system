import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import RangeFieldset from "./RangeFieldset";

const meta = {
    title: "Headless/RangeFieldset",
    component: RangeFieldset,
    tags: ["autodocs"],
} satisfies Meta<typeof RangeFieldset>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: (args) => (
        <form>
            <RangeFieldset {...args} />
        </form>
    ),
    play: async ({ canvas }) => {
        const lower = canvas.getByRole("slider", { name: "Lowest price" }) as HTMLInputElement;
        const upper = canvas.getByRole("slider", { name: "Highest price" });
        await expect(lower).toHaveValue("20");
        await expect(upper).toHaveValue("80");
        await expect(new FormData(lower.form!).get("price-min")).toBe("20");
    },
    args: {
        legend: "Price",
        minimumLabel: "Lowest price",
        maximumLabel: "Highest price",
        minimum: 20,
        maximum: 80,
        minimumName: "price-min",
        maximumName: "price-max",
    },
};
