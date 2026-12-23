import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import TextInputWithSearch from "./TextInputWithSearch";

const meta = {
    title: "Headless/TextInputWithSearch",
    component: TextInputWithSearch,
    tags: ["autodocs"],
    args: { label: "Find a document", inputLabel: "Document title", searchLabel: "Search" },
    render: (args) => <TextInputWithSearch {...args} />,
} satisfies Meta<typeof TextInputWithSearch>;

export default meta;
type Story = StoryObj<typeof TextInputWithSearch>;

export const Default: Story = {
    args: { onSearch: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Document title" });
        await userEvent.type(field, "Agenda{Enter}");
        await expect(args.onSearch).toHaveBeenCalledWith("Agenda");
        await userEvent.clear(field);
        await userEvent.type(field, "Minutes");
        await userEvent.click(canvas.getByRole("button", { name: "Search" }));
        await expect(args.onSearch).toHaveBeenLastCalledWith("Minutes");
        await expect(field).toHaveValue("Minutes");
    },
};

export const Required: Story = {
    args: { required: true, onSearch: fn() },
    play: async ({ args, canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Search" }));
        await expect(canvas.getByRole("textbox")).toBeInvalid();
        await expect(args.onSearch).not.toHaveBeenCalled();
    },
};

export const Disabled: Story = {
    args: { disabled: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Search" })).toBeDisabled();
        await expect(canvas.getByRole("textbox")).toBeDisabled();
    },
};
