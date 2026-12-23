import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect, fn } from "storybook/test";
import TimerButton from "./TimerButton.vue";

const meta = {
    title: "Headless/TimerButton",
    component: TimerButton,
    tags: ["autodocs"],
    args: { label: "Continue", duration: 30, disabled: false },
    render: (args) => ({
        components: { TimerButton },
        setup: () => ({ args }),
        template: '<TimerButton v-bind="args">Continue</TimerButton>',
    }),
} satisfies Meta<typeof TimerButton>;

export default meta;
type Story = StoryObj<typeof meta>;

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

export const DisabledFieldset: Story = {
    args: { duration: 1, onClick: fn() },
    render: (args) => ({
        components: { TimerButton },
        setup: () => ({ args }),
        template: '<fieldset disabled><TimerButton v-bind="args">Continue</TimerButton></fieldset>',
    }),
    play: async ({ canvas, args }) => {
        const button = canvas.getByRole("button", { name: "Continue" });
        await expect(button).toBeDisabled();
        await expect(button).toHaveAttribute("data-remaining-seconds", "1");
        await expect(args.onClick).not.toHaveBeenCalled();
    },
};
