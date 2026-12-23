import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import InlineEditForm from "./InlineEditForm";

const meta = {
    title: "Headless/InlineEditForm",
    component: InlineEditForm,
    tags: ["autodocs"],
    args: {
        label: "Edit title",
        editing: true,
        children: (
            <label>
                Title <input defaultValue="Draft" />
            </label>
        ),
    },
    render: (args) => <InlineEditForm {...args} />,
} satisfies Meta<typeof InlineEditForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    args: { onCancel: fn() },
    play: async ({ canvas, userEvent, args }) => {
        const title = canvas.getByRole("textbox");
        await userEvent.type(title, " 2");
        await userEvent.keyboard("{Escape}");
        await expect(args.onCancel).toHaveBeenCalledOnce();
    },
};
