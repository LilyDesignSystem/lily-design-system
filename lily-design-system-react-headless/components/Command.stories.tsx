import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useState } from "react";
import Command, { type CommandProps } from "./Command";

function Actions(args: CommandProps) {
    const [query, setQuery] = useState("");
    const [action, setAction] = useState("");
    return (
        <>
            <Command
                {...args}
                value={query}
                onChange={setQuery}
            >
                {["Open", "Save", "Save a copy"]
                    .filter((item) => item.toLowerCase().startsWith(query.toLowerCase()))
                    .map((item) => (
                        <div
                            key={item}
                            role="option"
                            aria-selected="false"
                            onClick={() => setAction(item)}
                        >
                            {item}
                        </div>
                    ))}
            </Command>
            <output>{action}</output>
        </>
    );
}

const meta = {
    title: "Headless/Command",
    component: Command,
    tags: ["autodocs"],
    args: { label: "Actions", children: null },
    render: (args) => <Actions {...args} />,
} satisfies Meta<typeof Command>;

export default meta;
type Story = StoryObj<typeof Command>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("searchbox", { name: "Actions" });
        await userEvent.type(field, "sa{ArrowUp}");
        await expect(field).toHaveValue("sa");
        await expect(canvas.getAllByRole("option")).toHaveLength(2);
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Save a copy");
        await expect(field).toHaveFocus();
    },
};
