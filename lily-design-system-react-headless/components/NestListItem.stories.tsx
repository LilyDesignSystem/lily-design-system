import type { Meta, StoryObj } from "@storybook/react-vite";
import NestListItem from "./NestListItem";

const meta = {
    title: "Headless/NestListItem",
    component: NestListItem,
    tags: ["autodocs"],
} satisfies Meta<typeof NestListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { children: "Appointments" } };
