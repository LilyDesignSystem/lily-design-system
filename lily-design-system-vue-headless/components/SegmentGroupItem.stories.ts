import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect } from "storybook/test";
import SegmentGroup from "./SegmentGroup.vue";
import SegmentGroupItem from "./SegmentGroupItem.vue";

const meta = {
    title: "Headless/SegmentGroupItem",
    component: SegmentGroupItem,
    tags: ["autodocs"],
    args: { value: "compact" },
    render: (args) => ({
        components: { SegmentGroup, SegmentGroupItem },
        setup: () => ({ args }),
        template: `
            <SegmentGroup label="Row density">
                <SegmentGroupItem value="regular" :checked="!args.checked">Regular</SegmentGroupItem>
                <SegmentGroupItem v-bind="args">Compact</SegmentGroupItem>
            </SegmentGroup>
        `,
    }),
} satisfies Meta<typeof SegmentGroupItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const compact = canvas.getByRole("radio", { name: "Compact" });
        await userEvent.click(compact);
        await expect(compact).toBeChecked();
        await expect(canvas.getByRole("radio", { name: "Regular" })).not.toBeChecked();
    },
};
export const Checked: Story = { args: { checked: true } };
export const DisabledSelection: Story = {
    args: { checked: true, disabled: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("radio", { name: "Compact" })).toBeDisabled();
        await expect(canvas.getByRole("radio", { name: "Regular" })).toHaveAttribute(
            "tabindex",
            "0",
        );
    },
};
