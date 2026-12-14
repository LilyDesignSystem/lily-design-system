import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<div x-data="lilyInlineEditForm()">\n  <button class="inline-edit-form-edit" x-bind="editButton"><!-- Consumer provides edit label --></button>\n  <form class="inline-edit-form" aria-label="" hidden x-bind="form">\n    <input name="title" aria-label="">\n    <button type="submit"><!-- Consumer provides save label --></button>\n  </form>\n</div>';

const meta = {
    title: "Headless/Inline Edit Form",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
