import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";
import Splitter, { type SplitterProps } from "./Splitter";

function ResizablePane(args: SplitterProps) {
    const [position, setPosition] = useState(args.value);
    return (
        <>
            <p>{args.label} with the arrow keys or drag the separator.</p>
            <Splitter
                {...args}
                value={position}
                onChange={(value) => {
                    setPosition(value);
                    args.onChange?.(value);
                }}
            />
            <output>
                {position}
                {args.unitSize ? " px" : "%"}
            </output>
        </>
    );
}

const meta = {
    title: "Headless/Splitter",
    component: Splitter,
    tags: ["autodocs"],
    args: { label: "Resize sidebar", value: 40, min: 20, max: 80, step: 2 },
    render: (args) => (
        <ResizablePane
            key={args.value}
            {...args}
        />
    ),
} satisfies Meta<typeof Splitter>;

export default meta;
type Story = StoryObj<typeof Splitter>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const divider = canvas.getByRole("separator", { name: "Resize sidebar" });
        divider.focus();
        await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
        await expect(canvas.getByRole("status")).toHaveTextContent("60%");
    },
};

export const PixelHeight: Story = {
    args: {
        label: "Resize preview",
        orientation: "horizontal",
        unitSize: 1,
        value: 240,
        min: 120,
        max: 480,
        step: 8,
    },
    play: async ({ canvas, userEvent }) => {
        const divider = canvas.getByRole("separator", { name: "Resize preview" });
        divider.focus();
        await userEvent.keyboard("{ArrowUp}");
        await expect(canvas.getByRole("status")).toHaveTextContent("232 px");
        await userEvent.keyboard("{End}");
        await expect(divider).toHaveAttribute("aria-valuenow", "480");
    },
};

export const Locked: Story = {
    args: { "aria-disabled": true },
    play: async ({ canvas, userEvent }) => {
        const divider = canvas.getByRole("separator");
        divider.focus();
        await userEvent.keyboard("{ArrowRight}{End}{Enter}");
        await expect(divider).toHaveFocus();
        await expect(divider).toHaveAttribute("aria-valuenow", "40");
    },
};
