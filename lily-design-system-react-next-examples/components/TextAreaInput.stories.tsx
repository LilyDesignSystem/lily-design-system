import type { Meta, StoryObj } from "@storybook/react-vite";
import TextAreaInput from "./TextAreaInput";

const meta = {
    title: "Headless/TextAreaInput",
    component: TextAreaInput,
    tags: ["autodocs"],
} satisfies Meta<typeof TextAreaInput>;

export default meta;
type Story = StoryObj<typeof TextAreaInput>;

export const Default: Story = {};

// Grows and shrinks with the text, from one row (tasks.md P96-T53).
export const AutoResize: Story = {
    args: { label: "Details", rows: 1, autoResize: true },
};
