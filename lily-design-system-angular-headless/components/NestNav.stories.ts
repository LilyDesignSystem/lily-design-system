import type { Meta, StoryObj } from "@storybook/angular";
import { NestNav } from "./NestNav";

const meta: Meta<NestNav> = {
    title: "Headless/NestNav",
    component: NestNav,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<NestNav>;

export const Default: Story = {};
