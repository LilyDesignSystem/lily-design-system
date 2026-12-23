/** Svelte snippets can change independently of their parent component.
 * Keep the keyboard entry point in sync without moving focus or selecting an item. */
export function watchTabStops(root: HTMLElement, sync: () => void, detach: () => void) {
    sync();
    const Observer = root.ownerDocument.defaultView?.MutationObserver;
    if (!Observer) return detach;

    // Observe membership and availability. The focus handlers write tabindex
    // themselves, and nested groups can share buttons with an outer toolbar.
    // Observing those writes would make each group refresh the other.
    const observer = new Observer(sync);
    observer.observe(root, {
        subtree: true,
        childList: true,
        attributeFilter: [
            "aria-checked",
            "aria-disabled",
            "aria-hidden",
            "aria-selected",
            "disabled",
            "hidden",
            "href",
            "inert",
            "role",
            "type",
        ],
    });

    return () => {
        observer.disconnect();
        detach();
    };
}
