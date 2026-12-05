import type { Meta, StoryObj } from "@storybook/react-vite";
import DrillList from "./DrillList";

const meta = {
    title: "Headless/DrillList",
    component: DrillList,
    tags: ["autodocs"],
} satisfies Meta<typeof DrillList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: "Appointments", children: "Appointments" } };
