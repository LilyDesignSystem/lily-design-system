import type { Meta, StoryObj } from "@storybook/react-vite";
import NestList from "./NestList";

const meta = {
    title: "Headless/NestList",
    component: NestList,
    tags: ["autodocs"],
} satisfies Meta<typeof NestList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: "Appointments", children: "Appointments" } };
