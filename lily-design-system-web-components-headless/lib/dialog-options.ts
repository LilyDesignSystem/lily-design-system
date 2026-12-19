// What a dialog's caller may choose (tasks.md P85-T16): where focus goes on opening and on closing, and whether a click on
// the backdrop closes it. Shared by every web catalog but Svelte (Dialog/modal.ts), React (Dialog.tsx) and Blazor
// (Drawer.razor.js), which have the same rules.

/** An element to focus, or a function that finds one when it is needed. */
export type FocusTarget = HTMLElement | null | undefined | (() => HTMLElement | null | undefined);

/** Where focus goes when a dialog opens and closes, instead of the first focusable element and the opener. */
export interface DialogFocus {
    /** On opening. For an alert dialog, the least destructive action (WAI-ARIA APG). Ignored when it is outside the dialog. */
    initialFocus?: FocusTarget;
    /** On closing. Ignored when it is no longer in the page: focus then goes to the opener, as without it. */
    returnFocus?: FocusTarget;
}

const resolve = (target: FocusTarget): HTMLElement | null | undefined =>
    typeof target === "function" ? target() : target;

/** Focus the chosen element when it is inside the dialog; false leaves the choice to the caller. */
export function focusChosen(dialog: HTMLElement, target: FocusTarget): boolean {
    const chosen = resolve(target);
    if (!chosen || !dialog.contains(chosen)) return false;
    chosen.focus();
    return true;
}

/** The chosen element to give focus back to while it is in the page, else the opener. */
export function returnTarget(target: FocusTarget, opener: HTMLElement | null): HTMLElement | null {
    const chosen = resolve(target);
    return chosen?.isConnected ? chosen : opener;
}

/**
 * Call `close` when the backdrop is clicked. Such a click reaches the `<dialog>` itself, at a point outside its box. The
 * press must start there too: a text selection dragged from inside the dialog and released outside it ends with the same
 * click, and must not close it. The listeners are on the dialog only; the function returned removes them.
 */
export function attachBackdropDismiss(dialog: HTMLElement, close: () => void): () => void {
    let pressedOutside = false;
    const outside = (event: MouseEvent): boolean => {
        if (event.target !== dialog) return false;
        const box = dialog.getBoundingClientRect();
        return (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
        );
    };
    const onPress = (event: PointerEvent): void => {
        pressedOutside = outside(event);
    };
    const onClick = (event: MouseEvent): void => {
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
