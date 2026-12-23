import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import Dial from "./Dial.vue";

const meta = {
    title: "Headless/Dial",
    component: Dial,
    tags: ["autodocs"],
} satisfies Meta<typeof Dial>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: "Volume" } };

export const PlaybackSpeed: Story = {
    args: { label: "Playback speed", modelValue: 1.1, min: 0.5, max: 2, step: 0.1 },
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
