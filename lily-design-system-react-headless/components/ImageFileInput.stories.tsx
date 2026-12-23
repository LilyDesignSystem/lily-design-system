import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import ImageFileInput from "./ImageFileInput";

const meta = {
    title: "Headless/ImageFileInput",
    component: ImageFileInput,
    tags: ["autodocs"],
    args: { label: "Profile picture" },
    render: (args) => <ImageFileInput {...args} />,
} satisfies Meta<typeof ImageFileInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Profile picture");
        if (!(field instanceof HTMLInputElement)) throw new Error("Missing picker");
        const image = new File(["photo"], "photo.png", { type: "image/png" });
        await userEvent.upload(field, image);
        await expect(field.files?.item(0)).toBe(image);
    },
};
