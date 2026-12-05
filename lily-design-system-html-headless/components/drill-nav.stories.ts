import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<nav class="drill-nav" aria-label="">
  <ol class="drill-list">
    <li class="drill-list-item"><a href="#one">One</a></li>
    <li class="drill-list-item" data-value="two">
      <button class="drill-button" type="button">Two</button>
      <ol class="drill-list" aria-label="Two">
        <li class="drill-list-item"><button class="drill-back-button" type="button">Back</button></li>
        <li class="drill-list-item"><a href="#two-a">Two A</a></li>
      </ol>
    </li>
  </ol>
</nav>`;

const meta = {
    title: "Headless/DrillNav",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
