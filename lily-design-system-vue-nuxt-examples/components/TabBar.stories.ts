import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect } from "storybook/test";
import { ref, useId } from "vue";
import TabBar from "./TabBar.vue";
import TabBarButton from "./TabBarButton.vue";
import TabPanel from "./TabPanel.vue";

const meta = {
    title: "Headless/TabBar",
    component: TabBar,
    tags: ["autodocs"],
    args: { label: "Settings" },
    render: (args) => ({
        components: { TabBar, TabBarButton, TabPanel },
        setup: () => ({
            args,
            id: useId(),
            active: ref("Account"),
            sections: ["Account", "Privacy"],
        }),
        template: `
            <TabBar v-bind="args">
                <TabBarButton v-for="section in sections" :key="section"
                    :id="id + section" :controls="id + '-panel-' + section"
                    :selected="active === section" @click="active = section">
                    {{section}}
                </TabBarButton>
            </TabBar>
            <TabPanel v-for="section in sections" :key="section" :label="section"
                :id="id + '-panel-' + section" :labelled-by="id + section" :selected="active === section">
                {{section}} preferences
            </TabPanel>
        `,
    }),
} satisfies Meta<typeof TabBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        canvas.getByRole("tab", { name: "Account" }).focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("tab", { name: "Privacy" })).toHaveFocus();
        await expect(canvas.getByRole("tabpanel", { name: "Account" })).toBeVisible();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("tabpanel", { name: "Privacy" })).toBeVisible();
    },
};
