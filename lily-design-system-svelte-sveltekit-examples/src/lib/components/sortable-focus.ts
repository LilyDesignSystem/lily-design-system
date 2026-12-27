// Reordering a keyed row can drop focus to the document body. Restore it
// only while the pressed button is still present and no other control took focus.
const pending = new WeakMap<Document, object>();

function focused(button: HTMLElement) {
    return (
        (button.getRootNode() as Document | ShadowRoot).activeElement ??
        button.ownerDocument.activeElement
    );
}

/** Also called after Blazor renders. An optional move button may have disappeared. */
export function restoreMoveFocus(button: HTMLElement | null, previous?: Element | null): boolean {
    if (!button?.isConnected || button.closest(":disabled, [hidden], [inert]")) return false;
    const active = focused(button);
    if (active !== button) {
        if (active && active !== button.ownerDocument.body && active !== previous) return false;
        button.focus();
    }
    // Firefox lays a moved row out late, and sends a key pressed before then to <body> although the button has focus
    // again (tasks.md P77-T1). Reading a box lays it out now.
    button.getClientRects();
    return focused(button) === button;
}

/** Report before queueing so the framework gets the first render turn.
 * A second check covers a deferred render, never a later Tab or another move. */
export function reportMove(button: HTMLElement, report?: () => void): void {
    const root = button.getRootNode();
    const doc = button.ownerDocument;
    const previous = focused(button);
    const request = {};
    pending.set(doc, request);
    report?.();
    const current = () => pending.get(doc) === request && button.getRootNode() === root;
    queueMicrotask(() => {
        if (!current() || !restoreMoveFocus(button, previous)) return;
        setTimeout(() => {
            if (current()) restoreMoveFocus(button);
        }, 0);
    });
}
