import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { FileUpload } from "./file-upload.js";
import { h } from "../stories/render.js";

if (!customElements.get("lily-file-upload")) customElements.define("lily-file-upload", FileUpload);

const meta: Meta = {
    title: "Content/FileUpload",
    render: (args) => h("lily-file-upload", args as Record<string, string | boolean>),
    args: {
        label: "Upload files",
        accept: ".pdf,.docx",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Multiple: Story = {
    args: {
        label: "Upload images",
        accept: "image/*",
        multiple: true,
    },
};

export const DropZone: Story = {
    args: { "drop-zone": true },
    play: async ({ canvas }) => {
        const button = canvas.getByRole("button", { name: "Upload files" });
        const zone = button.closest("lily-file-upload")!;
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(new File(["example"], "report.pdf", { type: "application/pdf" }));
        zone.dispatchEvent(new DragEvent("dragover", { dataTransfer, cancelable: true }));
        await expect(zone).toHaveAttribute("data-drag-over");
        zone.dispatchEvent(new DragEvent("drop", { dataTransfer, cancelable: true }));
        await expect(zone).not.toHaveAttribute("data-drag-over");
        await expect(zone.querySelector("[data-file-count]")).toHaveAttribute(
            "data-file-count",
            "1",
        );
    },
};

export const Disabled: Story = {
    args: { "drop-zone": true, disabled: true },
    play: async ({ canvas }) => {
        const button = canvas.getByRole("button", { name: "Upload files" });
        await expect(button).toBeDisabled();
        await expect(button.closest("lily-file-upload")!.querySelector("input")).toBeDisabled();
    },
};
