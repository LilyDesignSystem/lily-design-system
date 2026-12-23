import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import SegmentGroup from "./SegmentGroup";
import SegmentGroupItem from "./SegmentGroupItem";

const meta = {
    title: "Headless/SegmentGroupItem",
    component: SegmentGroupItem,
    tags: ["autodocs"],
    args: { children: "Compact", value: "compact" },
    render: (args) => (
        <SegmentGroup label="Row density">
            <SegmentGroupItem
                value="regular"
                checked={!args.checked}
            >
                Regular
            </SegmentGroupItem>
            <SegmentGroupItem {...args} />
        </SegmentGroup>
    ),
} satisfies Meta<typeof SegmentGroupItem>;

export default meta;
type Story = StoryObj<typeof SegmentGroupItem>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const compact = canvas.getByRole("radio", { name: "Compact" });
        await userEvent.click(compact);
        await expect(compact).toBeChecked();
        await expect(canvas.getByRole("radio", { name: "Regular" })).not.toBeChecked();
    },
};
export const Checked: Story = { args: { checked: true } };
export const Disabled: Story = {
    args: { disabled: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("radio", { name: "Compact" })).toBeDisabled();
    },
};
