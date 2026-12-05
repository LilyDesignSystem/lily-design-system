import type { Meta, StoryObj } from "@storybook/vue3-vite";
import RailLink from "./RailLink.vue";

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
