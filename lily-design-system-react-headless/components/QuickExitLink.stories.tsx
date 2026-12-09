import type { Meta, StoryObj } from "@storybook/react-vite";
import QuickExitLink from "./QuickExitLink";

const meta = {
    title: "Headless/QuickExitLink",
    component: QuickExitLink,
    tags: ["autodocs"],
} satisfies Meta<typeof QuickExitLink>;

export default meta;
type Story = StoryObj<typeof meta>;

// The shortcut is off here, so pressing Shift in Storybook does not leave it.
export const Default: Story = {
    args: { href: "https://www.example.org/", shortcut: false, children: "Exit this page" },
};
