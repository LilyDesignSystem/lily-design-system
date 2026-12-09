// Generated from shared/lightbox-dialog.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// Lightbox dialog: the behaviour of a server-rendered `lightbox-dialog` (HTML, Nunjucks, Alpine), shared by
// bin/sync-shared-modules. The framework catalogs render the same markup from their own state.
//
// The markup: a <dialog class="lightbox-dialog" aria-modal="true"> holding a .lightbox-dialog-close button, a
// <figure class="lightbox-dialog-figure"> with the picture, and optional .lightbox-dialog-previous and
// .lightbox-dialog-next buttons. The consumer opens it with showModal() (or command="show-modal"); the close button
// closes it, and the browser returns focus to the opener. Previous and next, and ArrowLeft and ArrowRight (swapped in
// right-to-left), dispatch bubbling `previous` and `next` events; the consumer swaps the picture and the label.

/** Close `dialog`, with close() where the browser has it. */
export function closeLightbox(dialog                   )       {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
}

/**
 * Wire one lightbox. `onStep` is called with "previous" or "next", before the event. `destroy()` (or `dispose()`)
 * removes the listeners.
 */
export function attach(
    dialog                   ,
    options                                            = {},
)                                       {
    const step = (name              ) => {
        options.onStep?.(name);
        dialog.dispatchEvent(new CustomEvent(name, { bubbles: true }));
    };
    const onClick = (event       ) => {
        const button = (event.target           ).closest("button");
        if (!button) return;
        if (button.classList.contains("lightbox-dialog-close")) closeLightbox(dialog);
        else if (button.classList.contains("lightbox-dialog-previous")) step("previous");
        else if (button.classList.contains("lightbox-dialog-next")) step("next");
    };
    const onKeydown = (event               ) => {
        if (event.defaultPrevented) return;
        // Alt, Ctrl and Meta arrows are the browser's (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        // Right-to-left swaps the horizontal arrows, as the other components do (tasks.md P68-T2).
        const rtl = getComputedStyle(dialog).direction === "rtl";
        const name               = (event.key === "ArrowRight") !== rtl ? "next" : "previous";
        const button = dialog.querySelector             (`.lightbox-dialog-${name}`);
        if (!button || button.hidden) return;
        event.preventDefault();
        step(name);
    };
    dialog.addEventListener("click", onClick);
    dialog.addEventListener("keydown", onKeydown);
    const destroy = () => {
        dialog.removeEventListener("click", onClick);
        dialog.removeEventListener("keydown", onKeydown);
    };
    return { destroy, dispose: destroy };
}

/** Wire every `dialog.lightbox-dialog` under `root`. */
export function autoInit(root             = document)                                         {
    return Array.from(
        root.querySelectorAll                   ("dialog.lightbox-dialog"),
        (dialog) => attach(dialog),
    );
}
