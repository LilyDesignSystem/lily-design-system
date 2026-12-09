// Family: lightbox dialog (lightbox-dialog). The behaviour is lightbox-dialog.js (shared/lightbox-dialog.ts).

export default {
    "lightbox-dialog": {
        tag: "dialog",
        keyboard:
            'open it with show() or command="show-modal"; Tab stays inside; Escape or the close button closes it; ArrowLeft and ArrowRight are previous and next, swapped in right-to-left',
        aria: 'a native <dialog> opened with showModal(), aria-modal="true", named by aria-label; the close button first',
        markup: `<dialog class="lightbox-dialog" aria-label="Harbour at dawn, photo 1 of 3" aria-modal="true" tabindex="-1" x-data="lilyLightboxDialog()" open>
  <button type="button" class="lightbox-dialog-close">Close</button>
  <figure class="lightbox-dialog-figure"><p>The picture goes here.</p></figure>
  <button type="button" class="lightbox-dialog-previous">Previous photo</button>
  <button type="button" class="lightbox-dialog-next">Next photo</button>
</dialog>`,
        test: `
  it("next counts a step and dispatches next; close closes", async () => {
    await mount("lightbox-dialog"); await tick();
    const next = vi.fn();
    el().addEventListener("next", next);
    el().querySelector(".lightbox-dialog-next").click(); await tick();
    expect(next).toHaveBeenCalledTimes(1);
    expect(window.Alpine.$data(el()).step).toBe("next");
    el().dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true })); await tick();
    expect(window.Alpine.$data(el()).step).toBe("previous");
    el().querySelector(".lightbox-dialog-close").click(); await tick();
    expect(el().hasAttribute("open")).toBe(false);
  });`,
        sel: "dialog.lightbox-dialog",
    },
};
