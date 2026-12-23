import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect } from "storybook/test";
import SplitView from "./SplitView.vue";
import Splitter from "./Splitter.vue";

const meta = {
    title: "Headless/SplitView",
    component: SplitView,
    tags: ["autodocs"],
    args: { label: "Editor and preview" },
    render: (args) => ({
        components: { SplitView },
        setup: () => ({ args }),
        template: `
            <SplitView v-bind="args">
                <template #primary>Editor</template>
                <template #secondary>Preview</template>
            </SplitView>
        `,
    }),
} satisfies Meta<typeof SplitView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const divider = canvas.getByRole("separator", { name: "Editor and preview" });
        divider.focus();
        await userEvent.keyboard("{Enter}");
        await expect(divider).toHaveAttribute("aria-valuenow", "0");
        await userEvent.keyboard("{Enter}");
        await expect(divider).toHaveAttribute("aria-valuenow", "50");
    },
};

export const NestedPanels: Story = {
    render: (args) => ({
        components: { SplitView, Splitter },
        setup: () => ({ args }),
        template: `
            <SplitView v-bind="args">
                <template #primary>
                    <SplitView label="Files and editor" orientation="vertical" :split-percent="25">
                        <template #primary>Files</template>
                        <template #secondary>Editor</template>
                    </SplitView>
                </template>
                <template #divider>
                    <Splitter label="Resize preview" orientation="horizontal" :step="5" />
                </template>
                <template #secondary>Preview</template>
            </SplitView>
        `,
    }),
    play: async ({ canvas, userEvent }) => {
        const nested = canvas.getByRole("separator", { name: "Files and editor" });
        nested.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(nested).toHaveAttribute("aria-valuenow", "26");
        const view = canvas.getByRole("group", { name: "Editor and preview" });
        await expect(view).toHaveAttribute("data-split-percent", "50");
        canvas.getByRole("separator", { name: "Resize preview" }).focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(view).toHaveAttribute("data-split-percent", "55");
    },
};
