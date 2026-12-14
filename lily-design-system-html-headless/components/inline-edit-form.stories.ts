import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<form
  class="inline-edit-form"
  aria-label=""
>
  <!-- Consumer provides form fields -->
</form>

<script>
  // InlineEditForm behavior
  (function() {
    'use strict';
    // InlineEditForm: consumer implements interactive behavior
    document.querySelectorAll('.inline-edit-form').forEach(function(el) {
      // Interactive behavior initialization
    });
  })();
</script>`;

const meta = {
    title: "Headless/InlineEditForm",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
