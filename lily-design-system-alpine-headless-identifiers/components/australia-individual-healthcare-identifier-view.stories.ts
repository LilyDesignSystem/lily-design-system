import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<span class="australia-individual-healthcare-identifier-view"\n  ><span class="screen-reader-span">Individual Healthcare Identifier&nbsp;</span></span\n>';

const meta = {
    title: "Headless/Australia Individual Healthcare Identifier View",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
