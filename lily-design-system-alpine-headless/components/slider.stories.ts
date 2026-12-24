import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<input class="slider" type="range" min="0" max="100" aria-label="" value="50" x-data="lilySlider()" x-bind="slider">';

const meta = {
    title: "Headless/Slider",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
