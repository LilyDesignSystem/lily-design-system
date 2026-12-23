import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { expect, fn } from "storybook/test";
import { TimerButton } from "./timer-button.js";
import { h } from "../stories/render.js";

if (!customElements.get("lily-timer-button"))
    customElements.define("lily-timer-button", TimerButton);

const SLOT = "Continue";

const meta: Meta = {
    title: "Buttons and links/TimerButton",
    render: (args) => h("lily-timer-button", args as Record<string, string | boolean>, SLOT),
    args: {
        label: "Continue",
        duration: "10",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Continue" });
        const fired = fn();
        button.closest("lily-timer-button")!.addEventListener("lily-activate", fired);
        await userEvent.click(button);
        await userEvent.keyboard("{Enter}");
        await expect(button).toHaveAttribute("data-remaining-seconds", "0");
        await expect(fired).toHaveBeenCalledTimes(1);
    },
};

export const Disabled: Story = {
    args: { disabled: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Continue" })).toBeDisabled();
    },
};
