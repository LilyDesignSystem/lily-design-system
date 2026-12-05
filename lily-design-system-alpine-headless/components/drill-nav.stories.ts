import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<nav class="drill-nav" aria-label="" x-data="lilyDrillNav([])">\n  <ol class="drill-list">\n    <li class="drill-list-item"><a href="#one">One</a></li>\n    <li class="drill-list-item" data-value="two">\n      <button class="drill-button" type="button">Two</button>\n      <ol class="drill-list" aria-label="Two">\n        <li class="drill-list-item"><button class="drill-back-button" type="button">Back</button></li>\n        <li class="drill-list-item"><a href="#two-a">Two A</a></li>\n      </ol>\n    </li>\n  </ol>\n</nav>';

const meta = {
    title: "Headless/Drill Nav",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
