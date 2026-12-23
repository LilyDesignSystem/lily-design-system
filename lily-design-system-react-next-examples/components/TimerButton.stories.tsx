import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import TimerButton from "./TimerButton";

const meta = {
    title: "Headless/TimerButton",
    component: TimerButton,
    tags: ["autodocs"],
    args: { label: "Continue", duration: 30, disabled: false, children: "Continue" },
    render: (args) => <TimerButton {...args} />,
} satisfies Meta<typeof TimerButton>;

export default meta;
type Story = StoryObj<typeof TimerButton>;

export const Default: Story = {
    args: { onClick: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Continue" });
        await userEvent.click(button);
        await userEvent.keyboard("{Enter}");
        await expect(button).toHaveAttribute("data-remaining-seconds", "0");
        await expect(args.onClick).toHaveBeenCalledTimes(1);
    },
};

export const Disabled: Story = {
    args: { disabled: true, onClick: fn() },
    play: async ({ args, canvas }) => {
        const button = canvas.getByRole("button", { name: "Continue" });
        await expect(button).toBeDisabled();
        await expect(button).toHaveAttribute("data-remaining-seconds", "30");
        await expect(args.onClick).not.toHaveBeenCalled();
    },
};

export const Unavailable: Story = {
    args: { "aria-disabled": true, duration: 1, onClick: fn() },
    play: async ({ canvas, userEvent, args }) => {
        const button = canvas.getByRole("button");
        await userEvent.click(button);
        await expect(args.onClick).not.toHaveBeenCalled();
        await expect(button).toHaveAttribute("data-remaining-seconds", "1");
    },
};

export const InactiveSection: Story = {
    args: { onClick: fn(), duration: 2 },
    render: (args) => (
        <fieldset disabled>
            <legend>Paused</legend>
            <TimerButton {...args} />
        </fieldset>
    ),
    play: async ({ canvas, userEvent, args }) => {
        const button = canvas.getByRole("button", { name: "Continue" });
        await expect(button).toBeDisabled();
        await userEvent.click(button);
        await expect(args.onClick).not.toHaveBeenCalled();
    },
};
