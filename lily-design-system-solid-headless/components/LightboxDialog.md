# LightboxDialog

LightboxDialog component (Solid)

A modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for a gallery. While open it renders a native `<dialog>` opened with showModal() by this catalog's modal dialog helper, so the page behind is inert, Tab stays inside, Escape closes and focus returns to the opener. Previous and next only report: the consumer swaps the picture and the label. ArrowLeft and ArrowRight are previous and next, swapped in right-to-left. See components/lightbox-dialog/AGENTS.md.
