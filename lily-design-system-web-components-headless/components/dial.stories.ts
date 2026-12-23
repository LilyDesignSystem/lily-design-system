import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { Dial } from "./dial.js";
import { h } from "../stories/render.js";

if (!customElements.get("lily-dial")) customElements.define("lily-dial", Dial);

const meta: Meta = {
    title: "Content/Dial",
    render: (args) => h("lily-dial", args as Record<string, string | boolean>),
    args: {
        label: "Volume",
        value: "50",
        min: "0",
        max: "100",
        step: "1",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const PlaybackSpeed: Story = {
    args: { label: "Playback speed", value: "1.1", min: "0.5", max: "2", step: "0.1" },
    play: async ({ canvas, userEvent }) => {
        const dial = canvas.getByRole("slider", { name: "Playback speed" });
        dial.focus();
        await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
        await expect(dial).toHaveAttribute("aria-valuenow", "1.4");
        await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
        await expect(dial).toHaveAttribute("aria-valuenow", "0.5");
        await userEvent.keyboard("{End}");
        await expect(dial).toHaveAttribute("aria-valuenow", "2");
        await userEvent.keyboard("{Home}");
        await expect(dial).toHaveAttribute("aria-valuenow", "0.5");
    },
};
