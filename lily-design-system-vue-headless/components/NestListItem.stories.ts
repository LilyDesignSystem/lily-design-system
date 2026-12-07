import type { Meta, StoryObj } from "@storybook/vue3-vite";
import NestListItem from "./NestListItem.vue";

const meta = {
    title: "Headless/NestListItem",
    component: NestListItem,
    tags: ["autodocs"],
} satisfies Meta<typeof NestListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
