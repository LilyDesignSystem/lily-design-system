import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { ContentsNav } from "./ContentsNav";

const meta: Meta<ContentsNav> = {
    title: "Headless/ContentsNav",
    component: ContentsNav,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<ContentsNav>;

export const Default: Story = {
    args: { label: "On this page", spy: true, current: "location" },
    render: (args) => ({
        moduleMetadata: { imports: [ContentsNav] },
        props: args,
        template:
            '<lily-contents-nav [label]="label" [spy]="spy" [current]="current"><ol><li><a href="#guide-intro">Introduction</a></li></ol></lily-contents-nav><h2 id="guide-intro">Introduction</h2><p>Choose a section to read.</p>',
    }),
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("navigation", { name: "On this page" })).toBeTruthy();
        await waitFor(() =>
            expect(canvas.getByRole("link", { name: "Introduction" })).toHaveAttribute(
                "aria-current",
                "location",
            ),
        );
    },
};
