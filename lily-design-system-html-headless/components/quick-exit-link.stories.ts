import type { Meta, StoryObj } from "@storybook/html-vite";

// The markup only: without the snippet's script, the link leaves as an ordinary link.
const html = `<a class="quick-exit-link" href="https://www.example.org/" rel="nofollow noreferrer">Exit this page</a>`;

const meta = {
    title: "Headless/QuickExitLink",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
