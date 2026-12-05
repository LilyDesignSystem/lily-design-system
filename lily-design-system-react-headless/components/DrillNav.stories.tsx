import type { Meta, StoryObj } from "@storybook/react-vite";
import DrillNav from "./DrillNav";

const meta = {
    title: "Headless/DrillNav",
    component: DrillNav,
    tags: ["autodocs"],
} satisfies Meta<typeof DrillNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: "Services", children: "Services" } };
