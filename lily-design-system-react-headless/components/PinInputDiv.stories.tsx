import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useState } from "react";
import Button from "./Button";
import PinInputDiv, { type PinInputDivProps } from "./PinInputDiv";

function CodeEntry(args: PinInputDivProps) {
    const [code, setCode] = useState(args.value ?? "");
    return (
        <form>
            <PinInputDiv
                {...args}
                value={code}
                onChange={(next) => {
                    setCode(next);
                    args.onChange?.(next);
                }}
            />
            <output>
                {code.length} of {args.length} digits entered
            </output>
            <Button type="reset">Reset</Button>
        </form>
    );
}

const meta = {
    title: "Headless/PinInputDiv",
    component: PinInputDiv,
    tags: ["autodocs"],
    args: {
        label: "Enter code",
        length: 4,
        digitLabel: (n: number, total: number) => `Digit ${n} of ${total}`,
    },
    render: (args) => (
        <CodeEntry
            key={args.value}
            {...args}
        />
    ),
} satisfies Meta<typeof PinInputDiv>;

export default meta;
type Story = StoryObj<typeof PinInputDiv>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const first = canvas.getByRole("textbox", { name: "Digit 1 of 4" });
        await userEvent.click(first);
        await userEvent.keyboard("12");
        await expect(canvas.getByRole("textbox", { name: "Digit 3 of 4" })).toHaveFocus();
        await userEvent.keyboard("{Backspace}");
        await expect(canvas.getByRole("textbox", { name: "Digit 2 of 4" })).toHaveFocus();
        await expect(canvas.getByRole("status")).toHaveTextContent("1 of 4");
    },
};

export const PasteCode: Story = {
    args: { length: 6 },
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("textbox", { name: "Digit 1 of 6" }));
        await userEvent.paste("012345");
        await expect(canvas.getByRole("status")).toHaveTextContent("6 of 6");
        await expect(canvas.getByRole("textbox", { name: "Digit 6 of 6" })).toHaveFocus();
    },
};

export const Disabled: Story = {
    args: { disabled: true },
    play: async ({ canvas }) => {
        for (const field of canvas.getAllByRole("textbox")) await expect(field).toBeDisabled();
    },
};

export const GroupNameFallback: Story = {
    args: { digitLabel: () => " " },
    play: async ({ canvas }) => {
        await expect(canvas.getAllByRole("textbox", { name: "Enter code" })).toHaveLength(4);
    },
};
