import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import SegmentGroup from "./SegmentGroup";
import SegmentGroupItem from "./SegmentGroupItem";

const meta = {
    title: "Headless/SegmentGroup",
    component: SegmentGroup,
    tags: ["autodocs"],
    args: {
        label: "Calendar view",
        children: (
            <>
                <SegmentGroupItem
                    value="day"
                    checked
                >
                    Day
                </SegmentGroupItem>
                <SegmentGroupItem
                    value="week"
                    disabled
                >
                    Week
                </SegmentGroupItem>
                <SegmentGroupItem value="month">Month</SegmentGroupItem>
            </>
        ),
    },
    render: (args) => <SegmentGroup {...args} />,
} satisfies Meta<typeof SegmentGroup>;

export default meta;
type Story = StoryObj<typeof SegmentGroup>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        canvas.getByRole("radio", { name: "Day" }).focus();
        await userEvent.keyboard("{ArrowRight}");
        const month = canvas.getByRole("radio", { name: "Month" });
        await expect(month).toHaveFocus();
        await expect(month).toBeChecked();
    },
};

export const UnavailableSelection: Story = {
    args: {
        children: (
            <>
                <SegmentGroupItem
                    value="day"
                    checked
                    disabled
                >
                    Day
                </SegmentGroupItem>
                <SegmentGroupItem value="week">Week</SegmentGroupItem>
                <SegmentGroupItem value="month">Month</SegmentGroupItem>
            </>
        ),
    },
    play: async ({ canvas, userEvent }) => {
        const week = canvas.getByRole("radio", { name: "Week" });
        await expect(week).toHaveAttribute("tabindex", "0");
        await expect(canvas.getByRole("radio", { name: "Day" })).toBeChecked();
        week.focus();
        await userEvent.keyboard(" ");
        await expect(week).toBeChecked();
    },
};
