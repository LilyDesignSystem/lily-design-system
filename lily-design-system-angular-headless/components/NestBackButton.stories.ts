import type { Meta, StoryObj } from "@storybook/angular";
import { NestBackButton } from "./NestBackButton";

const meta: Meta<NestBackButton> = {
    title: "Headless/NestBackButton",
    component: NestBackButton,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<NestBackButton>;

export const Default: Story = {};
