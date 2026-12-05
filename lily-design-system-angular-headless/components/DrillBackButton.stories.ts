import type { Meta, StoryObj } from "@storybook/angular";
import { DrillBackButton } from "./DrillBackButton";

const meta: Meta<DrillBackButton> = {
    title: "Headless/DrillBackButton",
    component: DrillBackButton,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<DrillBackButton>;

export const Default: Story = {};
