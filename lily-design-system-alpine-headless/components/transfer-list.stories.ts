import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<div class="transfer-list" role="group" aria-label="" x-data="lilyTransferList()" x-bind="group">\n  <section class="transfer-list-source" aria-label="">\n    <!-- Consumer provides the source list (typically a listbox) -->\n  </section>\n  <div class="transfer-list-actions">\n    <!-- Consumer provides the move buttons, each marked data-transfer-to="target" or "source" -->\n  </div>\n  <section class="transfer-list-target" aria-label="">\n    <!-- Consumer provides the target list (typically a listbox) -->\n  </section>\n</div>';

const meta = {
    title: "Headless/Transfer List",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
