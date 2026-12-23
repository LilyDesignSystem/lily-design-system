import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, fireEvent } from "storybook/test";

import ColorInput from "./ColorInput";

const meta = {
    title: "Headless/ColorInput",
    component: ColorInput,
    tags: ["autodocs"],
    args: { label: "Accent colour", defaultValue: "#112233", onChange: fn() },
    render: (args) => <ColorInput {...args} />,
} satisfies Meta<typeof ColorInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas }) => {
        const input = canvas.getByLabelText("Accent colour");
        await expect(input).toHaveAttribute("type", "color");
        await expect(input).toHaveValue("#112233");
        await fireEvent.change(input, { target: { value: "#335577" } });
        await expect(input).toHaveValue("#335577");
        await expect(args.onChange).toHaveBeenLastCalledWith("#335577");
    },
};
