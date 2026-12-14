import type { Meta, StoryObj } from "@storybook/react-vite";
import InlineEditForm from "./InlineEditForm";

const meta = {
    title: "Headless/InlineEditForm",
    component: InlineEditForm,
    tags: ["autodocs"],
} satisfies Meta<typeof InlineEditForm>;

export default meta;
type Story = StoryObj<typeof InlineEditForm>;

export const Default: Story = {};
