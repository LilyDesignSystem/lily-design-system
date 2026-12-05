import type { Meta, StoryObj } from "@storybook/react-vite";
import DrillBackButton from "./DrillBackButton";

const meta = {
    title: "Headless/DrillBackButton",
    component: DrillBackButton,
    tags: ["autodocs"],
} satisfies Meta<typeof DrillBackButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { children: "All services" } };
