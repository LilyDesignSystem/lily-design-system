import type { Meta, StoryObj } from "@storybook/vue3-vite";
import PageFeedback from "./PageFeedback.vue";

const meta = {
    title: "Headless/PageFeedback",
    component: PageFeedback,
    tags: ["autodocs"],
} satisfies Meta<typeof PageFeedback>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: { label: "Page feedback", yesLabel: "Yes", noLabel: "No" },
    render: (args) => ({
        components: { PageFeedback },
        setup: () => ({ args }),
        template: `<PageFeedback v-bind="args">
            <h2>Is this page useful?</h2>
            <template #yesResponse><p>Thank you for your feedback.</p></template>
            <template #noResponse><p>Thank you. Tell us what was wrong with this page.</p></template>
        </PageFeedback>`,
    }),
};
