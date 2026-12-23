import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect } from "storybook/test";
import { ref } from "vue";
import Splitter from "./Splitter.vue";

const meta = {
    title: "Headless/Splitter",
    component: Splitter,
    tags: ["autodocs"],
    args: { label: "Resize sidebar", step: 2, min: 20, max: 80 },
    render: (args) => ({
        components: { Splitter },
        setup: () => ({ args, value: ref(40) }),
        template: `
            <p>Drag the separator or use the arrow keys.</p>
            <Splitter v-bind="args" v-model="value" />
            <output>{{ args.unitSize ? value * args.unitSize + ' px' : value + '%' }}</output>
        `,
    }),
} satisfies Meta<typeof Splitter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        canvas.getByRole("separator", { name: "Resize sidebar" }).focus();
        await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
        await expect(canvas.getByRole("status")).toHaveTextContent("60%");
    },
};

export const PixelHeight: Story = {
    args: { orientation: "horizontal", label: "Resize preview", unitSize: 4 },
    play: async ({ canvas, userEvent }) => {
        canvas.getByRole("separator", { name: "Resize preview" }).focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByRole("status")).toHaveTextContent("168 px");
    },
};
