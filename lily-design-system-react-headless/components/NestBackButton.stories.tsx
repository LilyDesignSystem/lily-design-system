import type { Meta, StoryObj } from "@storybook/react-vite";
import NestBackButton from "./NestBackButton";

const meta = {
    title: "Headless/NestBackButton",
    component: NestBackButton,
    tags: ["autodocs"],
} satisfies Meta<typeof NestBackButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { children: "All services" } };
