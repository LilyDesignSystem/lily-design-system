import type { Meta, StoryObj } from "@storybook/vue3-vite";
import LightboxDialog from "./LightboxDialog.vue";

const meta = {
    title: "Headless/LightboxDialog",
    component: LightboxDialog,
    tags: ["autodocs"],
} satisfies Meta<typeof LightboxDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "Harbour at dawn, photo 1 of 3",
        closeLabel: "Close",
        previousLabel: "Previous photo",
        nextLabel: "Next photo",
        open: true,
    },
    render: (args) => ({
        components: { LightboxDialog },
        setup: () => ({ args }),
        template: `<LightboxDialog v-bind="args">
            <p>The picture goes here.</p>
            <template #caption>Boats moored in the harbour at dawn.</template>
        </LightboxDialog>`,
    }),
};
