import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./page-feedback.js";

const meta: Meta = {
    title: "Headless/PageFeedback",
    render: () => {
        const wrapper = document.createElement("div");
        wrapper.innerHTML = `<lily-page-feedback label="Page feedback" yes-label="Yes" no-label="No"><h2>Is this page useful?</h2><p yes-response>Thank you for your feedback.</p><p no-response>Thank you. Tell us what was wrong with this page.</p></lily-page-feedback>`;
        return wrapper;
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
