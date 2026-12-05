import type { Meta, StoryObj } from "@storybook/react-vite";
import RailNav from "./RailNav";

const meta = {
    title: "Headless/RailNav",
    component: RailNav,
    tags: ["autodocs"],
} satisfies Meta<typeof RailNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: { label: "Main", expandLabel: "Expand navigation", collapseLabel: "Collapse navigation" },
};
