// Where each dialog gives focus back, on a global like the modal stack (modal-stack.ts), so a dialog opened from inside
// another can ask the one beneath when both close at once (tasks.md P85-T34).
//
// bin/sync-shared-modules copies this into the catalogs. Edit it here.

const returnPoints = ((globalThis as unknown as Record<symbol, unknown>)[
    Symbol.for("lily.openModals.returns")
] ??= new WeakMap()) as WeakMap<Element, () => HTMLElement | null | undefined>;

/** Note, as a dialog opens, where it will give focus back. */
export function noteReturn(
    node: HTMLDialogElement,
    target: () => HTMLElement | null | undefined,
): void {
    returnPoints.set(node, target);
}

/**
 * Where focus can really go when a dialog closes: its target, unless that target closed with the dialog it was in, as
 * when "Discard changes" closes a confirmation and the form beneath it. Then it is where that dialog gives focus back.
 * Null when there is nowhere.
 */
export function returnPoint(target: HTMLElement | null | undefined): HTMLElement | null {
    const seen = new Set<Element>();
    while (target) {
        const beneath = target.closest("dialog");
        if (target.isConnected && (!beneath || beneath.open)) return target;
        // Two dialogs can each have been opened from inside the other.
        if (!beneath || seen.has(beneath)) return null;
        seen.add(beneath);
        target = returnPoints.get(beneath)?.();
    }
    return null;
}
