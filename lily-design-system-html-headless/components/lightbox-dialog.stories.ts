import type { Meta, StoryObj } from "@storybook/html-vite";

// The markup only; the snippet's script wires the buttons.
const html = `<dialog class="lightbox-dialog" aria-label="Harbour at dawn, photo 1 of 3" aria-modal="true" tabindex="-1" open>
  <button type="button" class="lightbox-dialog-close">Close</button>
  <figure class="lightbox-dialog-figure">
    <p>The picture goes here.</p>
    <figcaption class="lightbox-dialog-caption">Boats moored in the harbour at dawn.</figcaption>
  </figure>
  <button type="button" class="lightbox-dialog-previous">Previous photo</button>
  <button type="button" class="lightbox-dialog-next">Next photo</button>
</dialog>`;

const meta = {
    title: "Headless/LightboxDialog",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
