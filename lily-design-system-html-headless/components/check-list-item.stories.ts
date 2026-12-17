import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<ol>
  <li class="check-list-item">
    <label>
      <input
        type="checkbox"
        name="roadmap"
        value="rm-102"
        aria-describedby="check-list-item-description-rm-102"
      />
      Cardiac care
    </label>
    <span
      class="check-list-item-description"
      id="check-list-item-description-rm-102"
      >Owned by the heart team</span
    >
  </li>
</ol>`;

const meta = {
    title: "Headless/CheckListItem",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
