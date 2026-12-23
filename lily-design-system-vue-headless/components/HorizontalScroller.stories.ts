import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import HorizontalScroller from "./HorizontalScroller.vue";

const meta = {
    title: "Headless/HorizontalScroller",
    component: HorizontalScroller,
    tags: ["autodocs"],
} satisfies Meta<typeof HorizontalScroller>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: { label: "Weekly notes" },
    render: (args) => ({
        components: { HorizontalScroller },
        setup: () => ({ args }),
        template:
            '<HorizontalScroller v-bind="args" style="display: flex; overflow-x: auto; max-width: 24rem;"><label>Monday<input type="text" /></label><p>Tuesday</p><p>Wednesday</p><p>Thursday</p><p>Friday</p></HorizontalScroller>',
    }),
    play: async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Monday" });
        await userEvent.type(input, "ab{ArrowLeft}c");
        await expect(input).toHaveValue("acb");
        await userEvent.keyboard("{Home}d{End}e");
        await expect(input).toHaveValue("dacbe");
    },
};
