import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import Dial from "./Dial";

const meta = {
    title: "Headless/Dial",
    component: Dial,
    tags: ["autodocs"],
} satisfies Meta<typeof Dial>;

export default meta;
type Story = StoryObj<typeof Dial>;

export const Default: Story = { args: { label: "Volume" } };

export const PlaybackSpeed: Story = {
    args: {
        onKeyDown: (event) => {
            if (event.key === "ArrowRight") event.preventDefault();
        },
        label: "Playback speed",
        value: 1.1,
        min: 0.5,
        max: 2,
        step: 0.1,
    },
    play: async ({ canvas, userEvent }) => {
        const dial = canvas.getByRole("slider", { name: "Playback speed" });
        dial.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(dial).toHaveAttribute("aria-valuenow", "1.1");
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
