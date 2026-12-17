import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<span class="bulgaria-edinen-grazhdanski-nomer-view"\n  ><span class="screen-reader-span">Uniform Civil Number&nbsp;</span></span\n>';

const meta = {
    title: "Headless/Bulgaria Edinen Grazhdanski Nomer View",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
