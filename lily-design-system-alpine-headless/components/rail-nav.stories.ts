import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<nav class="rail-nav" aria-label="" x-data="lilyRailNav()">\n  <button type="button" class="rail-nav-toggle" data-expand-label="Expand navigation" data-collapse-label="Collapse navigation"><span class="rail-nav-toggle-label"></span></button>\n  <div class="tooltip rail-nav-tooltip" popover="manual" aria-hidden="true"></div>\n  <ul>\n    <li>\n      <a class="rail-link" href="#roadmaps" aria-current="page"><span class="rail-link-icon" aria-hidden="true">Ro</span> <span class="rail-link-label">Roadmaps</span></a>\n      <div class="tooltip rail-link-tooltip" popover="manual" aria-hidden="true">Roadmaps</div>\n    </li>\n  </ul>\n</nav>';

const meta = {
    title: "Headless/Rail Nav",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
