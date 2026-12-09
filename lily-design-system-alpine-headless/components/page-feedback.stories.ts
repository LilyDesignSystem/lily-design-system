import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<section class="page-feedback" aria-label="Page feedback" x-data="lilyPageFeedback()" :data-answer="answer">\n  <div class="page-feedback-question">\n    <h2>Is this page useful?</h2>\n    <div class="page-feedback-actions">\n      <button type="button" class="page-feedback-yes">Yes</button>\n      <button type="button" class="page-feedback-no">No</button>\n    </div>\n  </div>\n  <div class="page-feedback-yes-response" tabindex="-1" hidden>\n    <p>Thank you for your feedback.</p>\n  </div>\n  <div class="page-feedback-no-response" tabindex="-1" hidden>\n    <p>Thank you. You can <a href="#report">tell us what was wrong with this page</a>.</p>\n  </div>\n</section>';

const meta = {
    title: "Headless/Page Feedback",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
