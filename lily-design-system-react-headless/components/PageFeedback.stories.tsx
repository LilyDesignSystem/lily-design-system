import type { Meta, StoryObj } from "@storybook/react-vite";
import PageFeedback from "./PageFeedback";

const meta = {
    title: "Headless/PageFeedback",
    component: PageFeedback,
    tags: ["autodocs"],
} satisfies Meta<typeof PageFeedback>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "Page feedback",
        yesLabel: "Yes",
        noLabel: "No",
        children: <h2>Is this page useful?</h2>,
        yesResponse: <p>Thank you for your feedback.</p>,
        noResponse: <p>Thank you. Tell us what was wrong with this page.</p>,
    },
};
