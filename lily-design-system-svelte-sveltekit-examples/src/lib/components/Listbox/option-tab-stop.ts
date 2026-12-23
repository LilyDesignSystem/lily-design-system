/** Keep the current option in the tab order without changing selection.
 * Restore the original attributes if focus moves back to the listbox itself
 * in active-descendant mode. */
export function optionTabStop(root: HTMLElement) {
    const original = new Map<HTMLElement, string | null>();
    let current: HTMLElement | undefined;
    let available = new Map<Element, number>();

    function restore(item: HTMLElement, index: string | null) {
        if (index === null) item.removeAttribute("tabindex");
        else item.setAttribute("tabindex", index);
        original.delete(item);
    }

    function focus(event: FocusEvent) {
        const target = event.target as HTMLElement;
        if (target === current || root.tabIndex >= 0 || !available.has(target)) return;
        if (current) current.tabIndex = -1;
        current = target;
        current.tabIndex = 0;
    }

    root.addEventListener("focusin", focus);
    return {
        // Ignore tabindex writes made by this controller, including on focus.
        changed(record: MutationRecord) {
            if (record.attributeName !== "tabindex" || record.target === root) return true;
            const item = record.target as HTMLElement;
            return (
                original.has(item) &&
                item.getAttribute("tabindex") !== (item === current ? "0" : "-1")
            );
        },
        sync(all: Set<HTMLElement>, items: HTMLElement[], positions: Map<Element, number>) {
            available = positions;
            for (const [item, index] of original) {
                if (!all.has(item)) restore(item, index);
            }
            const focused = (root.getRootNode() as Document | ShadowRoot).activeElement;
            current =
                root.tabIndex >= 0
                    ? undefined
                    : (items.find((item) => item === focused) ??
                      items.find((item) => item.getAttribute("tabindex") === "0") ??
                      items.find((item) => item.getAttribute("aria-selected") === "true") ??
                      items[0]);
            for (const item of all) {
                if (!original.has(item)) original.set(item, item.getAttribute("tabindex"));
                const index = item === current ? "0" : "-1";
                if (item.getAttribute("tabindex") !== index) item.setAttribute("tabindex", index);
            }
        },
        destroy() {
            root.removeEventListener("focusin", focus);
            for (const [item, index] of original) restore(item, index);
        },
    };
}
