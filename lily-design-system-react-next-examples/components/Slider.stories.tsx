import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, fireEvent } from "storybook/test";

import Slider from "./Slider";

const meta = {
    title: "Headless/Slider",
    component: Slider,
    tags: ["autodocs"],
    args: { label: "Playback speed", defaultValue: 1, onChange: fn(), min: 1, max: 3, step: 0.5 },
    render: (args) => <Slider {...args} />,
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas }) => {
        const input = canvas.getByRole("slider", { name: "Playback speed" });
        await expect(input).toHaveAttribute("type", "range");
        await expect(input).toHaveValue("1");
        await fireEvent.change(input, { target: { value: "2" } });
        await expect(input).toHaveValue("2");
        await expect(args.onChange).toHaveBeenLastCalledWith(2);
    },
};
