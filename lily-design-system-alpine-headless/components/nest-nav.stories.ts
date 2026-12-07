import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<nav class="nest-nav" aria-label="" x-data="lilyNestNav([])">\n  <ol class="nest-list">\n    <li class="nest-list-item"><a href="#one">One</a></li>\n    <li class="nest-list-item" data-value="two">\n      <button class="nest-button" type="button">Two</button>\n      <ol class="nest-list" aria-label="Two">\n        <li class="nest-list-item"><button class="nest-back-button" type="button">Back</button></li>\n        <li class="nest-list-item"><a href="#two-a">Two A</a></li>\n      </ol>\n    </li>\n  </ol>\n</nav>';

const meta = {
    title: "Headless/Nest Nav",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
