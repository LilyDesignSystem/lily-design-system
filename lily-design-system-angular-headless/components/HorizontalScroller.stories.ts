import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { HorizontalScroller } from "./HorizontalScroller";

const meta: Meta<HorizontalScroller> = {
    title: "Headless/HorizontalScroller",
    component: HorizontalScroller,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<HorizontalScroller>;

export const Default: Story = {
    args: { label: "Weekly notes" },
    render: (args) => ({
        moduleMetadata: { imports: [HorizontalScroller] },
        props: args,
        template:
            '<lily-horizontal-scroller [label]="label" style="display: flex; overflow-x: auto; max-width: 24rem;"><label>Monday<input type="text" /></label><p>Tuesday</p><p>Wednesday</p><p>Thursday</p><p>Friday</p></lily-horizontal-scroller>',
    }),
    play: async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Monday" });
        await userEvent.type(input, "ab{ArrowLeft}c");
        await expect(input).toHaveValue("acb");
        await userEvent.keyboard("{Home}d{End}e");
        await expect(input).toHaveValue("dacbe");
    },
};
