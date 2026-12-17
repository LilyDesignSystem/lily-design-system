import type { Meta, StoryObj } from "@storybook/vue3-vite";
import CheckListItem from "./CheckListItem.vue";

const meta = {
    title: "Headless/CheckListItem",
    component: CheckListItem,
    tags: ["autodocs"],
} satisfies Meta<typeof CheckListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CheckedWithDescription: Story = {
    args: { checked: true, name: "roadmap", value: "rm-102" },
    render: (args) => ({
        components: { CheckListItem },
        setup: () => ({ args }),
        template: `<ol><CheckListItem v-bind="args">Cardiac care<template #description>Owned by the heart team</template></CheckListItem></ol>`,
    }),
    tags: ["autodocs", "!dev"],
};
