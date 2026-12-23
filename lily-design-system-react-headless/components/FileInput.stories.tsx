import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import FileInput from "./FileInput";

const meta = {
    title: "Headless/FileInput",
    component: FileInput,
    tags: ["autodocs"],
    args: { label: "Documents", accept: ".txt", multiple: true },
    render: (args) => <FileInput {...args} />,
} satisfies Meta<typeof FileInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Documents") as HTMLInputElement;
        await expect(field).toHaveAttribute("type", "file");
        await userEvent.upload(field, [
            new File(["First"], "one.txt", { type: "text/plain" }),
            new File(["Second"], "two.txt", { type: "text/plain" }),
        ]);
        await expect(field.files).toHaveLength(2);
    },
};
