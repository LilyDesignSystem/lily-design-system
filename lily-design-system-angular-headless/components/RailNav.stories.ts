import type { Meta, StoryObj } from "@storybook/angular";
import { RailNav } from "./RailNav";

const meta: Meta<RailNav> = {
    title: "Headless/RailNav",
    component: RailNav,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<RailNav>;

export const Default: Story = {
    args: { label: "Main", expandLabel: "Expand navigation", collapseLabel: "Collapse navigation" },
};
