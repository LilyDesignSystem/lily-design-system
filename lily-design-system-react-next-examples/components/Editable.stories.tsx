import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import Editable from "./Editable";
const meta = {
    title: "Headless/Editable",
    component: Editable,
    tags: ["autodocs"],
    args: { label: "Document title" },
    render: (args) => <Editable {...args} />,
} satisfies Meta<typeof Editable>;

export default meta;
type Story = StoryObj<typeof Editable>;

export const Default: Story = {
    args: { onValueChange: fn(), onEditingChange: fn() },
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Document title" }));
        await expect(canvas.getByRole("textbox")).toHaveFocus();
        await userEvent.keyboard("Budget{Enter}");
        await expect(args.onValueChange).toHaveBeenCalledWith("Budget");
        await expect(args.onEditingChange).toHaveBeenLastCalledWith(false);
        await expect(canvas.getByRole("button", { name: "Budget, Document title" })).toHaveFocus();
        await userEvent.keyboard("{Enter} draft{Escape}");
        await expect(canvas.getByRole("button")).toHaveTextContent("Budget");
        await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    },
};

export const Disabled: Story = {
    args: { disabled: true, value: "Budget" },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("button")).toBeDisabled();
    },
};

export const ResetDraft: Story = {
    args: { value: "Budget", editing: true },
    render: (args) => (
        <form>
            <Editable {...args} />
            <button type="reset">Reset draft</button>
        </form>
    ),
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Document title" });
        await userEvent.type(field, " draft");
        await expect(field).toHaveValue("Budget draft");
        await userEvent.click(canvas.getByRole("button", { name: "Reset draft" }));
        await waitFor(() => expect(field).toHaveValue("Budget"));
    },
};
