import type { Meta, StoryObj } from "@storybook/angular";
import { expect, fn } from "storybook/test";
import { TimerButton } from "./TimerButton";

const meta: Meta<TimerButton> = {
    title: "Headless/TimerButton",
    component: TimerButton,
    tags: ["autodocs"],
    args: { label: "Continue", duration: 30, disabled: false },
    render: (args) => ({
        props: args,
        template:
            '<lily-timer-button [label]="label" [duration]="duration" [disabled]="disabled" (fired)="fired()">Continue</lily-timer-button>',
    }),
};

export default meta;
type Story = StoryObj<TimerButton>;

export const Default: Story = {
    args: { fired: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Continue" });
        await userEvent.click(button);
        await userEvent.keyboard("{Enter}");
        await expect(button).toHaveAttribute("data-remaining-seconds", "0");
        await expect(args.fired).toHaveBeenCalledTimes(1);
    },
};

export const Disabled: Story = {
    args: { disabled: true, fired: fn() },
    play: async ({ args, canvas }) => {
        const button = canvas.getByRole("button", { name: "Continue" });
        await expect(button).toBeDisabled();
        await expect(button).toHaveAttribute("data-remaining-seconds", "30");
        await expect(args.fired).not.toHaveBeenCalled();
    },
};

export const DisabledFieldset: Story = {
    args: { duration: 1, fired: fn() },
    render: (args) => ({
        props: args,
        template:
            '<fieldset disabled><lily-timer-button [label]="label" [duration]="duration" (fired)="fired()">Continue</lily-timer-button></fieldset>',
    }),
    play: async ({ canvas, args }) => {
        const button = canvas.getByRole("button", { name: "Continue" });
        await expect(button).toBeDisabled();
        await expect(button).toHaveAttribute("data-remaining-seconds", "1");
        await expect(args.fired).not.toHaveBeenCalled();
    },
};
