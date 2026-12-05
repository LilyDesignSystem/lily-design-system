import type { Meta, StoryObj } from "@storybook/react-vite";
import RailLink from "./RailLink";

const meta = {
    title: "Headless/RailLink",
    component: RailLink,
    tags: ["autodocs"],
} satisfies Meta<typeof RailLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: { href: "#roadmaps", label: "Roadmaps", initials: "Ro" },
};
