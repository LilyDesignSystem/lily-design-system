import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<dialog class="lightbox-dialog" aria-label="Harbour at dawn, photo 1 of 3" aria-modal="true" tabindex="-1" x-data="lilyLightboxDialog()" open>\n  <button type="button" class="lightbox-dialog-close">Close</button>\n  <figure class="lightbox-dialog-figure"><p>The picture goes here.</p></figure>\n  <button type="button" class="lightbox-dialog-previous">Previous photo</button>\n  <button type="button" class="lightbox-dialog-next">Next photo</button>\n</dialog>';

const meta = {
    title: "Headless/Lightbox Dialog",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
