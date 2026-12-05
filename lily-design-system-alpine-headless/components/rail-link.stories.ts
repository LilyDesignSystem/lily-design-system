import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<a\n  class="rail-link"\n  href="#roadmaps"\n  aria-current="page"\n  ><span\n    class="rail-link-icon"\n    aria-hidden="true"\n    >Ro</span\n  >\n  <span class="rail-link-label">Roadmaps</span></a\n>\n<div\n  class="tooltip rail-link-tooltip"\n  popover="manual"\n  aria-hidden="true"\n>\n  Roadmaps\n</div>';

const meta = {
    title: "Headless/Rail Link",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
