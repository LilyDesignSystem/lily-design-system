import type { Meta, StoryObj } from "@storybook/angular";
import { DrillList } from "./DrillList";

const meta: Meta<DrillList> = {
    title: "Headless/DrillList",
    component: DrillList,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<DrillList>;

export const Default: Story = {};
