import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<section class="page-feedback" aria-label="Page feedback">
  <div class="page-feedback-question">
    <h2>Is this page useful?</h2>
    <div class="page-feedback-actions">
      <button type="button" class="page-feedback-yes">Yes</button>
      <button type="button" class="page-feedback-no">No</button>
    </div>
  </div>
  <div class="page-feedback-yes-response" tabindex="-1" hidden>
    <p>Thank you for your feedback.</p>
  </div>
  <div class="page-feedback-no-response" tabindex="-1" hidden>
    <p>Thank you. You can <a href="#report">tell us what was wrong with this page</a>.</p>
  </div>
</section>`;

const meta = {
    title: "Headless/PageFeedback",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
