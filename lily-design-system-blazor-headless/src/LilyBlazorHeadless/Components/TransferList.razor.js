// TransferList.razor.js -- focus after a move for TransferList.razor (tasks.md P75-T6).
// Port of lily-design-system-svelte-headless TransferList.svelte. Blazor C# cannot move DOM focus after the consumer's
// re-render, and the move buttons are the consumer's, so this module (browser APIs only, no styling) watches clicks on
// buttons marked data-transfer-to="target" or "source". Focus stays on such a button while it still has work; when the move
// leaves it disabled, aria-disabled or gone, focus follows the items into that list: its listbox, else its first focusable
// element. Focus that the consumer has already moved elsewhere is left alone.

export function attach(root) {
    function onclick(event) {
        const button =
            event.target && event.target.closest
                ? event.target.closest("[data-transfer-to]")
                : null;
        if (!button || !root.contains(button)) return;
        const side = button.getAttribute("data-transfer-to") === "source" ? "source" : "target";
        setTimeout(() => {
            const done =
                !button.isConnected ||
                button.disabled ||
                button.getAttribute("aria-disabled") === "true";
            if (!done) return;
            const active = document.activeElement;
            if (active && active !== document.body && active !== button && root.contains(active))
                return;
            const list = root.querySelector(`.transfer-list-${side}`);
            const next = list
                ? list.querySelector(
                      '[role="listbox"], [tabindex="0"], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]',
                  )
                : null;
            if (next) next.focus();
        }, 0);
    }
    root.addEventListener("click", onclick);
    return {
        dispose() {
            root.removeEventListener("click", onclick);
        },
    };
}
