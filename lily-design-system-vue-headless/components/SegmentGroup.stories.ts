import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect } from "storybook/test";
import { ref } from "vue";
import SegmentGroup from "./SegmentGroup.vue";
import SegmentGroupItem from "./SegmentGroupItem.vue";

const meta = {
    title: "Headless/SegmentGroup",
    component: SegmentGroup,
    tags: ["autodocs"],
    args: { label: "Calendar view" },
    render: (args) => ({
        components: { SegmentGroup, SegmentGroupItem },
        setup: () => ({ args, view: ref("Day"), views: ["Day", "Week", "Month"] }),
        template: `
            <SegmentGroup v-bind="args">
                <SegmentGroupItem v-for="item in views" :key="item" :value="item"
                    :disabled="item === 'Week'" :checked="view === item" @click="view = item">
                    {{item}}
                </SegmentGroupItem>
            </SegmentGroup>
            <output>{{view}}</output>
        `,
    }),
} satisfies Meta<typeof SegmentGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        canvas.getByRole("radio", { name: "Day" }).focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("radio", { name: "Month" })).toBeChecked();
        await expect(canvas.getByRole("status")).toHaveTextContent("Month");
    },
};
