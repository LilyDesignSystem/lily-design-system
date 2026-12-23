import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { Splitter } from "./Splitter";

const meta: Meta<Splitter> = {
    title: "Headless/Splitter",
    component: Splitter,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<Splitter>;

export const Default: Story = {
    render: () => ({
        moduleMetadata: { imports: [Splitter] },
        template: `<lily-splitter label="Resize sidebar" [value]="40" [min]="20" [max]="80" [step]="2" />`,
    }),
    play: async ({ canvas, userEvent }) => {
        const handle = canvas.getByRole("separator", { name: "Resize sidebar" });
        handle.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(handle).toHaveAttribute("aria-valuenow", "42");
        await userEvent.keyboard("{Enter}");
        await expect(handle).toHaveAttribute("aria-valuenow", "20");
        await userEvent.keyboard("{Enter}");
        await expect(handle).toHaveAttribute("aria-valuenow", "42");
        await expect(handle).toHaveFocus();
    },
};
