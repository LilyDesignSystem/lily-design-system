// Generated from shared/dialog-options.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// What a dialog's caller may choose (tasks.md P85-T16): where focus goes on opening and on closing, and whether a click on
// the backdrop closes it. Shared by every web catalog but Svelte (Dialog/modal.ts), React (Dialog.tsx) and Blazor
// (Drawer.razor.js), which have the same rules.

/** An element to focus, or a function that finds one when it is needed. */

/** Where focus goes when a dialog opens and closes, instead of the first focusable element and the opener. */

const resolve = (target             )                                 =>
    typeof target === "function" ? target() : target;

/** Focus the chosen element when it is inside the dialog; false leaves the choice to the caller. */
export function focusChosen(dialog             , target             )          {
    const chosen = resolve(target);
    if (!chosen || !dialog.contains(chosen)) return false;
    chosen.focus();
    return true;
}

/** The chosen element to give focus back to while it is in the page, else the opener. */
export function returnTarget(target             , opener                    )                     {
    const chosen = resolve(target);
    return chosen?.isConnected ? chosen : opener;
}

/**
 * Call `close` when the backdrop is clicked. Such a click reaches the `<dialog>` itself, at a point outside its box. The
 * press must start there too: a text selection dragged from inside the dialog and released outside it ends with the same
 * click, and must not close it. The listeners are on the dialog only; the function returned removes them.
 */
export function attachBackdropDismiss(dialog             , close            )             {
    let pressedOutside = false;
    const outside = (event            )          => {
        if (event.target !== dialog) return false;
        const box = dialog.getBoundingClientRect();
        return (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
        );
    };
    const onPress = (event              )       => {
        pressedOutside = outside(event);
    };
    const onClick = (event            )       => {
        if (pressedOutside && outside(event)) close();
        pressedOutside = false;
    };
    dialog.addEventListener("pointerdown", onPress);
    dialog.addEventListener("click", onClick);
    return () => {
        dialog.removeEventListener("pointerdown", onPress);
        dialog.removeEventListener("click", onClick);
    };
}
