import type { Meta, StoryObj } from "@storybook/vue3-vite";
import CookieBanner from "./CookieBanner.vue";

const meta = {
    title: "Headless/CookieBanner",
    component: CookieBanner,
    tags: ["autodocs"],
} satisfies Meta<typeof CookieBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "Cookies on Example Service",
        acceptLabel: "Accept additional cookies",
        rejectLabel: "Reject additional cookies",
        hideLabel: "Hide cookie message",
    },
    render: (args) => ({
        components: { CookieBanner },
        setup: () => ({ args }),
        template: `<CookieBanner v-bind="args">
            <p>We'd like to use analytics cookies to improve this service.</p>
            <template #accepted><p>You've accepted additional cookies.</p></template>
            <template #rejected><p>You've rejected additional cookies.</p></template>
        </CookieBanner>`,
    }),
};
