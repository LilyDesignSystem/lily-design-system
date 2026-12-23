import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { TransferList } from "./TransferList";

const meta: Meta<TransferList> = {
    title: "Headless/TransferList",
    component: TransferList,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<TransferList>;

export const Default: Story = {
    render: () => ({
        moduleMetadata: { imports: [TransferList] },
        props: { assigned: false },
        template: `<lily-transfer-list label="Assign roles" sourceLabel="Available" targetLabel="Selected"><select source aria-label="Available roles" size="3">@if (!assigned) {<option>Editor</option>}</select><div actions><button type="button" data-transfer-to="target" [disabled]="assigned" (click)="assigned = true">Add editor</button><button type="button" data-transfer-to="source" [disabled]="!assigned" (click)="assigned = false">Remove editor</button></div><select target aria-label="Selected roles" size="3">@if (assigned) {<option>Editor</option>}</select></lily-transfer-list>`,
    }),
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
