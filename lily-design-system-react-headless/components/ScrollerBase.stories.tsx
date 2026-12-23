import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import ScrollerBase from "./ScrollerBase";

const meta = {
    title: "Headless/ScrollerBase",
    component: ScrollerBase,
    tags: ["autodocs"],
    args: {
        label: "Walking route",
        children: (
            <>
                <p>Meet at the park.</p>
                <p>Cross the footbridge.</p>
            </>
        ),
    },
    render: function Route(args) {
        const [progress, setProgress] = useState(0);
        const [index, setIndex] = useState(0);
        return (
            <>
                <ScrollerBase
                    {...args}
                    onProgressChange={setProgress}
                    onIndexChange={setIndex}
                />
                <p>Step {index + 1}</p>
                <progress
                    aria-label="Route progress"
                    value={progress}
                    max="1"
                />
            </>
        );
    },
} satisfies Meta<typeof ScrollerBase>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const route = canvas.getByRole("group", { name: "Walking route" });
        await expect(canvas.getByRole("progressbar", { name: "Route progress" })).toHaveAttribute(
            "max",
            "1",
        );
        await expect(route.children).toHaveLength(2);
        await expect(route.lastElementChild).toHaveTextContent("Cross the footbridge.");
    },
};
