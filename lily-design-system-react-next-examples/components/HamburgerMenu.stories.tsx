import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import HamburgerMenu from "./HamburgerMenu";

const meta = {
    title: "Headless/HamburgerMenu",
    component: HamburgerMenu,
    tags: ["autodocs"],
} satisfies Meta<typeof HamburgerMenu>;

export default meta;
type Story = StoryObj<typeof HamburgerMenu>;

export const Default: Story = {
    args: { label: "Menu", children: <a href="#overview">Overview</a> },
    play: async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Menu" });
        await expect(trigger).not.toHaveAttribute("aria-controls");
        await userEvent.click(trigger);
        const link = canvas.getByRole("link", { name: "Overview" });
        link.focus();
        await userEvent.keyboard("{Escape}");
        await expect(trigger).toHaveFocus();
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
    },
};
