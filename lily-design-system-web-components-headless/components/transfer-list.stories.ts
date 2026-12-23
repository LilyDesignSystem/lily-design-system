import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { TransferList } from "./transfer-list.js";
import { expect, waitFor } from "storybook/test";
import { h } from "../stories/render.js";

if (!customElements.get("lily-transfer-list"))
    customElements.define("lily-transfer-list", TransferList);

const SLOT = `<select slot="source" aria-label="Available roles" size="3"><option>Editor</option></select><div slot="actions"><button type="button" data-transfer-to="target" >Add editor</button><button type="button" data-transfer-to="source" disabled>Remove editor</button></div><select slot="target" aria-label="Selected roles" size="3"></select>`;

const meta: Meta = {
    title: "Content/TransferList",
    render: (args) => {
        const group = h("lily-transfer-list", args as Record<string, string | boolean>, SLOT);
        const [available, selected] = group.querySelectorAll("select");
        const [add, remove] = group.querySelectorAll("button");
        const option = available.querySelector("option")!;
        function assign(active: boolean) {
            (active ? selected : available).append(option);
            add.disabled = active;
            remove.disabled = !active;
        }
        add.addEventListener("click", () => assign(true));
        remove.addEventListener("click", () => assign(false));
        return group;
    },
    args: {
        label: "Assign roles",
        "source-label": "Available roles",
        "target-label": "Selected roles",
    },
};

export default meta;
type Story = StoryObj;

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
