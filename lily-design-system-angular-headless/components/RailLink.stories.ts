import type { Meta, StoryObj } from "@storybook/angular";
import { RailLink } from "./RailLink";

const meta: Meta<RailLink> = {
    title: "Headless/RailLink",
    component: RailLink,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<RailLink>;

export const Default: Story = {
    args: { href: "#roadmaps", label: "Roadmaps", initials: "Ro" },
};
