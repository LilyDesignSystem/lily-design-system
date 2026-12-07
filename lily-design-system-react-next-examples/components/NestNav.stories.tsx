import type { Meta, StoryObj } from "@storybook/react-vite";
import NestNav from "./NestNav";

const meta = {
    title: "Headless/NestNav",
    component: NestNav,
    tags: ["autodocs"],
} satisfies Meta<typeof NestNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: "Services", children: "Services" } };
