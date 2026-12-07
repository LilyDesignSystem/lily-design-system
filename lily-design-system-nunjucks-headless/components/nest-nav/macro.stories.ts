import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<nav class="nest-nav" aria-label="">
  <ol class="nest-list">
    <li class="nest-list-item"><a href="#one">One</a></li>
    <li class="nest-list-item" data-value="two">
      <button class="nest-button" type="button">Two</button>
      <ol class="nest-list" aria-label="Two">
        <li class="nest-list-item"><button class="nest-back-button" type="button">Back</button></li>
        <li class="nest-list-item"><a href="#two-a">Two A</a></li>
      </ol>
    </li>
  </ol>
</nav>`;

const meta = {
    title: "Headless/NestNav",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
