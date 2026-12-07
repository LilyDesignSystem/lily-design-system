import type { Meta, StoryObj } from "@storybook/react-vite";
import NestButton from "./NestButton";

const meta = {
    title: "Headless/NestButton",
    component: NestButton,
    tags: ["autodocs"],
} satisfies Meta<typeof NestButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { children: "Appointments" } };
