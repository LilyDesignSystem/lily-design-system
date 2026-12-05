import type { Meta, StoryObj } from "@storybook/angular";
import { DrillButton } from "./DrillButton";

const meta: Meta<DrillButton> = {
    title: "Headless/DrillButton",
    component: DrillButton,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<DrillButton>;

export const Default: Story = {};
