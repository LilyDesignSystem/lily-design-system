import type { Meta, StoryObj } from "@storybook/angular";
import { InlineEditForm } from "./InlineEditForm";

const meta: Meta<InlineEditForm> = {
    title: "Headless/InlineEditForm",
    component: InlineEditForm,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<InlineEditForm>;

export const Default: Story = {};
