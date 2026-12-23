import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import TransferList from "./TransferList.vue";

const meta = {
    title: "Headless/TransferList",
    component: TransferList,
    tags: ["autodocs"],
    args: { label: "Assign roles", sourceLabel: "Available", targetLabel: "Selected" },
    render: (args) => ({
        components: { TransferList },
        setup: () => ({ args }),
        data: () => ({ assigned: false }),
        template: `<TransferList v-bind="args"><template #source><select aria-label="Available roles" size="3"><option v-if="!assigned">Editor</option></select></template><template #actions><button type="button" data-transfer-to="target" :disabled="assigned" @click="assigned = true">Add editor</button><button type="button" data-transfer-to="source" :disabled="!assigned" @click="assigned = false">Remove editor</button></template><template #target><select aria-label="Selected roles" size="3"><option v-if="assigned">Editor</option></select></template></TransferList>`,
    }),
} satisfies Meta<typeof TransferList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const add = canvas.getByRole("button", { name: "Add editor" });
        const remove = canvas.getByRole("button", { name: "Remove editor" });
        const selected = canvas.getByRole("listbox", { name: "Selected roles" });
        const available = canvas.getByRole("listbox", { name: "Available roles" });
        add.focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(selected).toHaveFocus());
        await expect(selected).toHaveTextContent("Editor");
        await expect(add).toBeDisabled();
        remove.focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(available).toHaveFocus());
        await expect(available).toHaveTextContent("Editor");
        await expect(remove).toBeDisabled();
    },
};
