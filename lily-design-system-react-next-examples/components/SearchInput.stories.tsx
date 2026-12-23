import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import SearchInput from "./SearchInput";

const meta = {
    title: "Headless/SearchInput",
    component: SearchInput,
    tags: ["autodocs"],
    args: { label: "Find documents" },
    render: (args) => <SearchInput {...args} />,
} satisfies Meta<typeof SearchInput>;

export default meta;
type Story = StoryObj<typeof SearchInput>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const field = canvas.getByRole("searchbox", { name: "Find documents" });
        await expect(field).toHaveAttribute("type", "search");
        await userEvent.type(field, "Budget");
        await expect(field).toHaveValue("Budget");
        await expect(args.onChange).toHaveBeenLastCalledWith("Budget");
        await userEvent.keyboard("{Escape}");
        await expect(field).toHaveValue("");
        await expect(args.onChange).toHaveBeenLastCalledWith("");
    },
};
