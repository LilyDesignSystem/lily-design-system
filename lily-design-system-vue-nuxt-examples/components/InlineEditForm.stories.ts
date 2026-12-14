import type { Meta, StoryObj } from "@storybook/vue3-vite";
import InlineEditForm from "./InlineEditForm.vue";

const meta = {
    title: "Headless/InlineEditForm",
    component: InlineEditForm,
    tags: ["autodocs"],
} satisfies Meta<typeof InlineEditForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
