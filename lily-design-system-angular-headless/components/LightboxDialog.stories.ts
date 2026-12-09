import type { Meta, StoryObj } from "@storybook/angular";
import { LightboxDialog } from "./LightboxDialog";

const meta: Meta<LightboxDialog> = {
    title: "Headless/LightboxDialog",
    component: LightboxDialog,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<LightboxDialog>;

export const Default: Story = {
    render: () => ({
        template: `<lily-lightbox-dialog
            label="Harbour at dawn, photo 1 of 3"
            closeLabel="Close"
            previousLabel="Previous photo"
            nextLabel="Next photo"
            [open]="true"
        >
            <p>The picture goes here.</p>
            <span caption>Boats moored in the harbour at dawn.</span>
        </lily-lightbox-dialog>`,
    }),
};
