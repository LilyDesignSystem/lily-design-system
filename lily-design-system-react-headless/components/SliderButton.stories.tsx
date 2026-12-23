import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import SliderButton from "./SliderButton";

const meta = {
    title: "Headless/SliderButton",
    component: SliderButton,
    tags: ["autodocs"],
    args: { label: "Confirm booking", step: 25, children: "Confirm booking" },
    render: (args) => (
        <>
            <p id="booking-hint">Drag across the button and release, or press Enter.</p>
            <SliderButton
                {...args}
                aria-describedby="booking-hint"
            />
            <details>
                <summary>Confirm without dragging</summary>
                <button
                    type="button"
                    onClick={() => args.onConfirm?.()}
                >
                    Confirm booking
                </button>
            </details>
        </>
    ),
} satisfies Meta<typeof SliderButton>;

export default meta;
type Story = StoryObj<typeof SliderButton>;

export const Default: Story = {
    args: { onConfirm: fn() },
    play: async ({ canvas, userEvent, args }) => {
        const track = canvas.getByRole("slider");
        track.focus();
        await userEvent.keyboard("{ArrowUp}");
        await expect(track).toHaveAttribute("aria-valuenow", "25");
        await userEvent.keyboard("{Escape}");
        await expect(track).toHaveAttribute("aria-valuenow", "0");
        await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}");
        await expect(track).toHaveAttribute("aria-valuenow", "0");
        await expect(args.onConfirm).toHaveBeenCalledTimes(1);
    },
};
export const RightToLeft: Story = {
    args: { dir: "rtl", onConfirm: fn() },
    play: async ({ canvas, userEvent }) => {
        const track = canvas.getByRole("slider");
        track.focus();
        await userEvent.keyboard("{ArrowLeft}");
        await expect(track).toHaveAttribute("aria-valuenow", "25");
        await userEvent.keyboard("{ArrowRight}");
        await expect(track).toHaveAttribute("aria-valuenow", "0");
    },
};
