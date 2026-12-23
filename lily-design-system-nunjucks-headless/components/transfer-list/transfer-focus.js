// Generated from shared/transfer-focus.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// Keep keyboard focus on the move button while it has work. If that
// action disappears or becomes unavailable, follow the items (P75-T6).
const BLOCKED = ':disabled, [aria-disabled="true"], [inert], [hidden], [aria-hidden="true"]';
const FOCUSABLE = '[tabindex="0"], button, input:not([type="hidden"]), select, textarea, a[href]';

function follow(root             , button             , side        )       {
    if (!root.isConnected || (root.contains(button) && !button.closest(BLOCKED))) return;
    const scope = root.getRootNode()                         ;
    const focusMoved = () => {
        const active = scope.activeElement ?? root.ownerDocument.activeElement;
        return active && active !== root.ownerDocument.body && active !== button;
    };
    if (focusMoved()) return;
    const list = root.querySelector(`:scope > .transfer-list-${side}`);
    if (!list) return;
    for (const selector of ['[role="listbox"]', FOCUSABLE]) {
        for (const item of list.querySelectorAll             (selector)) {
            if (item.closest(BLOCKED) || item.closest(".transfer-list") !== root) continue;
            item.focus();
            // A listbox may forward focus to its active option synchronously.
            if (focusMoved()) return;
        }
    }
}

export function attachTransferFocus(root             )             {
    let pending                                           ;
    // Listen after the action has queued its render. Use the original
    // event path because the button may already have removed itself.
    function onClick(event            )       {
        let button                         ;
        for (const node of event.composedPath()) {
            if (node === root) break;
            if ((node        ).nodeType !== 1) continue;
            const element = node               ;
            if (element.classList.contains("transfer-list")) return;
            if (!button && element.hasAttribute("data-transfer-to")) button = element;
        }
        if (!button) return;
        const side = button.getAttribute("data-transfer-to");
        if (side !== "source" && side !== "target") return;
        clearTimeout(pending);
        pending = setTimeout(() => follow(root, button, side), 0);
    }
    root.addEventListener("click", onClick);
    return () => {
        root.removeEventListener("click", onClick);
        clearTimeout(pending);
    };
}
