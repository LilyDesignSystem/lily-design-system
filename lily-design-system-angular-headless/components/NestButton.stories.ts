import type { Meta, StoryObj } from "@storybook/angular";
import { NestButton } from "./NestButton";

const meta: Meta<NestButton> = {
    title: "Headless/NestButton",
    component: NestButton,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<NestButton>;

export const Default: Story = {};
