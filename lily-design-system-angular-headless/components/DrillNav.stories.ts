import type { Meta, StoryObj } from "@storybook/angular";
import { DrillNav } from "./DrillNav";

const meta: Meta<DrillNav> = {
    title: "Headless/DrillNav",
    component: DrillNav,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<DrillNav>;

export const Default: Story = {};
