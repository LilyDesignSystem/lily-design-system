import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { Dial } from "./Dial";

const meta: Meta<Dial> = {
    title: "Headless/Dial",
    component: Dial,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<Dial>;

export const Default: Story = { args: { label: "Volume" } };

export const PlaybackSpeed: Story = {
    args: { label: "Playback speed", value: 1.1, min: 0.5, max: 2, step: 0.1 },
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
