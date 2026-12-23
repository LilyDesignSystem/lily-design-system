import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect } from "storybook/test";
import { ref, useId } from "vue";
import TabBar from "./TabBar.vue";
import TabBarButton from "./TabBarButton.vue";
import TabPanel from "./TabPanel.vue";

const meta = {
    title: "Headless/TabBarButton",
    component: TabBarButton,
    tags: ["autodocs"],
    args: { controls: "draft-preview" },
    render: (args) => ({
        components: { TabBar, TabBarButton, TabPanel },
        setup: () => ({ args, id: useId(), preview: ref(false), saved: ref(false) }),
        template: `
            <form @submit.prevent="saved = true">
                <TabBar label="Draft">
                    <TabBarButton :controls="id" :selected="!preview" @click="preview = false">Edit</TabBarButton>
                    <TabBarButton v-bind="args" :selected="preview" @click="preview = true">Preview</TabBarButton>
                </TabBar>
                <TabPanel :id="id" label="Edit" :selected="!preview">Draft text</TabPanel>
                <TabPanel :id="args.controls" label="Preview" :selected="preview">Article preview</TabPanel>
                <output>{{saved ? 'Saved' : 'Unsaved'}}</output>
            </form>
        `,
    }),
} satisfies Meta<typeof TabBarButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("tab", { name: "Preview" }));
        await expect(canvas.getByRole("tabpanel", { name: "Preview" })).toBeVisible();
        await expect(canvas.getByRole("status")).toHaveTextContent("Unsaved");
    },
};
