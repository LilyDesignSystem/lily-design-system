import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import FileUpload from "./FileUpload";

const meta = {
    title: "Headless/FileUpload",
    component: FileUpload,
    tags: ["autodocs"],
    args: {
        label: "Attach documents",
        multiple: true,
        dropZone: true,
        selectedLabel: (count) => `Selected documents: ${count}`,
    },
    render: (args) => <FileUpload {...args} />,
} satisfies Meta<typeof FileUpload>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Attach documents" });
        const input = trigger.parentElement!.querySelector("input")!;
        await userEvent.upload(input, new File(["Contents"], "notes.txt", { type: "text/plain" }));
        await expect(canvas.getByText("Selected documents: 1")).toHaveAttribute(
            "data-file-count",
            "1",
        );
    },
};
