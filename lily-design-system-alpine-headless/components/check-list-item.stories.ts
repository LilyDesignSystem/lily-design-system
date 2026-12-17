import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<ol>\n  <li class="check-list-item">\n    <label>\n      <input\n        type="checkbox"\n        name="example"\n        value="example"\n        aria-describedby="check-list-item-description-example"\n      >\n      <!-- Consumer provides the item text -->\n    </label>\n    <span\n      class="check-list-item-description"\n      id="check-list-item-description-example"\n    >\n      <!-- Consumer provides the optional description -->\n    </span>\n  </li>\n</ol>';

const meta = {
    title: "Headless/Check List Item",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
