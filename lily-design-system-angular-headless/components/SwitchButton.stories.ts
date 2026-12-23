import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { SwitchButton } from "./SwitchButton";

const meta: Meta<SwitchButton> = {
    title: "Headless/SwitchButton",
    component: SwitchButton,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<SwitchButton>;

export const Default: Story = {
    args: { label: "Email updates", name: "updates" },

    render: (args) => ({
        props: args,
        template: `
            <form aria-label="Preferences">
                <lily-switch-button [label]="label" [name]="name">Email updates</lily-switch-button>
                <button type="reset">Reset</button>
            </form>`,
    }),
    play: async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form", { name: "Preferences" }) as HTMLFormElement;
        const button = canvas.getByRole("switch", { name: "Email updates" });
        await userEvent.click(button);
        await expect(button).toHaveAttribute("aria-checked", "true");
        await expect(new FormData(form).get("updates")).toBe("on");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(button).toHaveAttribute("aria-checked", "false"));
        await expect(new FormData(form).has("updates")).toBe(false);
    },
};
