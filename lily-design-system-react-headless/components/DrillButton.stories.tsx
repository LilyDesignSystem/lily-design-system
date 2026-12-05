import type { Meta, StoryObj } from "@storybook/react-vite";
import DrillButton from "./DrillButton";

const meta = {
    title: "Headless/DrillButton",
    component: DrillButton,
    tags: ["autodocs"],
} satisfies Meta<typeof DrillButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { children: "Appointments" } };
