import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./lightbox-dialog.js";

const meta: Meta = {
    title: "Headless/LightboxDialog",
    render: () => {
        const wrapper = document.createElement("div");
        wrapper.innerHTML = `<lily-lightbox-dialog open label="Harbour at dawn, photo 1 of 3" close-label="Close" previous-label="Previous photo" next-label="Next photo"><p>The picture goes here.</p><span caption>Boats moored in the harbour at dawn.</span></lily-lightbox-dialog>`;
        return wrapper;
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
