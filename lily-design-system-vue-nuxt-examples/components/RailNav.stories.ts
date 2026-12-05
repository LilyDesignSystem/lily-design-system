import type { Meta, StoryObj } from "@storybook/vue3-vite";
import RailNav from "./RailNav.vue";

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
