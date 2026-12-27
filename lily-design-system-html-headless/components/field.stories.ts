import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<div
  class="field"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>`;

const meta = {
    title: "Headless/Field",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const HiddenMessages: Story = {
    render: () => `<div class="field">
      <label for="name">Name</label>
      <input id="name">
      <div hidden><p class="field-error" id="error">Enter your name</p></div>
    </div>`,
};
