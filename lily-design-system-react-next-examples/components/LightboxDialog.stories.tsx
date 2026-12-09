import type { Meta, StoryObj } from "@storybook/react-vite";
import LightboxDialog from "./LightboxDialog";

const meta = {
    title: "Headless/LightboxDialog",
    component: LightboxDialog,
    tags: ["autodocs"],
} satisfies Meta<typeof LightboxDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "Harbour at dawn, photo 1 of 3",
        closeLabel: "Close",
        previousLabel: "Previous photo",
        nextLabel: "Next photo",
        open: true,
        children: <p>The picture goes here.</p>,
        caption: "Boats moored in the harbour at dawn.",
    },
};
