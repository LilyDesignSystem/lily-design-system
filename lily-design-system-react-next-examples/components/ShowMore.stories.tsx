import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import ShowMore from "./ShowMore";

const meta = {
    title: "Headless/ShowMore",
    component: ShowMore,
    tags: ["autodocs"],
    render: (args) => <ShowMore {...args} />,
} satisfies Meta<typeof ShowMore>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button");
        await userEvent.click(button);
        await expect(button).toHaveAccessibleName("Show less");
    },
    args: {
        moreLabel: "Show more",
        lessLabel: "Show less",
        children: "Long content that the consumer clamps with CSS.",
    },
};

export const Unavailable: Story = {
    args: { ...Default.args, "aria-disabled": true },
    play: async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button");
        await userEvent.click(button);
        await expect(button).toHaveAttribute("aria-expanded", "false");
    },
};
