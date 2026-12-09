import type { Meta, StoryObj } from "@storybook/angular";
import { QuickExitLink } from "./QuickExitLink";

const meta: Meta<QuickExitLink> = {
    title: "Headless/QuickExitLink",
    component: QuickExitLink,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<QuickExitLink>;

// The shortcut is off here, so pressing Shift in Storybook does not leave it.
export const Default: Story = {
    render: () => ({
        template:
            '<lily-quick-exit-link href="https://www.example.org/" [shortcut]="false">Exit this page</lily-quick-exit-link>',
    }),
};
