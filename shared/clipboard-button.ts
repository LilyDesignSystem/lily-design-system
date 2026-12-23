import { createClipboardCopy } from "./clipboard-copy.js";

/** The standalone HTML button and the optional Nunjucks widget script. */
export function attachClipboardButton(button: HTMLButtonElement) {
    const copied = (value: boolean) => button.setAttribute("data-copied", String(value));
    const controller = createClipboardCopy(copied);
    const view = button.ownerDocument.defaultView!;
    const source = () => {
        const literal = button.getAttribute("data-clipboard-text");
        if (literal !== null) return literal;
        const selector = button.getAttribute("data-clipboard-target");
        if (!selector) return button.textContent;
        const root = button.getRootNode() as Document | ShadowRoot;
        const target = root.querySelector(selector);
        if (!target) throw new Error("ClipboardCopyButton target not found");
        return "value" in target ? String(target.value) : target.textContent;
    };
    const click = (event: MouseEvent) => {
        if (
            event.defaultPrevented ||
            !button.isConnected ||
            button.matches(':disabled, [aria-disabled="true"]')
        )
            return;
        void controller.copy({
            source,
            duration: Number(button.getAttribute("data-duration") ?? 2000),
            write: (text) => view.navigator.clipboard.writeText(text),
            active: () => button.isConnected,
            success: () =>
                button.dispatchEvent(new view.CustomEvent("lily-success", { bubbles: true })),
            failure: (error) =>
                button.dispatchEvent(
                    new view.CustomEvent("lily-error", { bubbles: true, detail: { error } }),
                ),
        });
    };
    copied(false);
    button.addEventListener("click", click);
    return () => {
        controller.cancel();
        button.removeEventListener("click", click);
        copied(false);
    };
}
