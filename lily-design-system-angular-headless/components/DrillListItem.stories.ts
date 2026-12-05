import type { Meta, StoryObj } from "@storybook/angular";
import { DrillListItem } from "./DrillListItem";

const meta: Meta<DrillListItem> = {
    title: "Headless/DrillListItem",
    component: DrillListItem,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<DrillListItem>;

export const Default: Story = {};
