import type { Meta, StoryObj } from "@storybook/angular";
import { PageFeedback } from "./PageFeedback";

const meta: Meta<PageFeedback> = {
    title: "Headless/PageFeedback",
    component: PageFeedback,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<PageFeedback>;

export const Default: Story = {
    render: () => ({
        template: `<lily-page-feedback label="Page feedback" yesLabel="Yes" noLabel="No">
            <h2>Is this page useful?</h2>
            <p yesResponse>Thank you for your feedback.</p>
            <p noResponse>Thank you. Tell us what was wrong with this page.</p>
        </lily-page-feedback>`,
    }),
};
