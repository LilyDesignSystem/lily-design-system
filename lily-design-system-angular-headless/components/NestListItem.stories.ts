import type { Meta, StoryObj } from "@storybook/angular";
import { NestListItem } from "./NestListItem";

const meta: Meta<NestListItem> = {
    title: "Headless/NestListItem",
    component: NestListItem,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<NestListItem>;

export const Default: Story = {};
