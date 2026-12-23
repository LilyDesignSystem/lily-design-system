import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import SwitchButton from "./SwitchButton";

const meta = {
    title: "Headless/SwitchButton",
    component: SwitchButton,
    tags: ["autodocs"],
    render: (args) => (
        <form aria-label="Preferences">
            <label>
                Email updates <SwitchButton {...args} />
            </label>
            <button type="reset">Reset</button>
        </form>
    ),
} satisfies Meta<typeof SwitchButton>;

export default meta;
type Story = StoryObj<typeof SwitchButton>;

export const Default: Story = {
    args: { label: "Email updates", name: "updates" },
    play: async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form", { name: "Preferences" });
        if (!(form instanceof HTMLFormElement)) throw new Error("Missing preferences form");
        const button = canvas.getByRole("switch", { name: "Email updates" });
        await expect(button).toHaveAttribute("type", "button");
        await userEvent.click(button);
        await expect(button).toHaveAttribute("aria-checked", "true");
        await expect(new FormData(form).get("updates")).toBe("on");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(button).toHaveAttribute("aria-checked", "false"));
        await expect(new FormData(form).has("updates")).toBe(false);
    },
};

export const Vetoed: Story = {
    args: { label: "Email updates", name: "updates", onClick: (event) => event.preventDefault() },
    play: async ({ canvas, userEvent }) => {
        const control = canvas.getByRole("switch");
        control.focus();
        await userEvent.keyboard(" ");
        await expect(control).toHaveAttribute("aria-checked", "false");
    },
};
